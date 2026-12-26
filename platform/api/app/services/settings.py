"""Platform settings — registry, seeding, resolution and bulk updates.

The registry below is the single source of truth for which keys exist, what
they control, and how values are validated. Effective value resolution:

  row present + ``updated_by`` set → admin override, ``source="db"``
  row present + ``updated_by`` NULL → seeded value, ``source="env"``
  row missing                    → env/prototype default, ``source="env"``

Seeding happens in the alembic migration and again on first read
(``ensure_seeded``), so keys added later appear without a manual backfill.

Values that matter elsewhere (institute name/tagline/logo) are read by
``app.routers.branding`` through :func:`resolved_map` — DB override wins over
the installer's ``INSTITUTE_*`` env, and env wins over prototype defaults.
"""

from __future__ import annotations

import base64
import logging
import re
from dataclasses import dataclass
from datetime import UTC, datetime
from typing import TYPE_CHECKING, Any

from pydantic import EmailStr, TypeAdapter, ValidationError
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.orm import Session

from app import __version__
from app.core.config import Settings, get_settings
from app.models.setting import Setting
from app.models.user import User
from app.services import setup as setup_service

if TYPE_CHECKING:
    from redis import Redis

logger = logging.getLogger(__name__)

CACHE_KEY = "bloom:settings:payload:v1"
CACHE_TTL_SECONDS = 120

# Returned in place of a `secret`-type value on every GET; PATCHing this
# string (or an empty value) is a no-op so the stored secret is kept.
SECRET_MASK = "********"

_email_adapter: TypeAdapter[str] = TypeAdapter(EmailStr)
_URL_RE = re.compile(r"^https?://[^\s]+$", re.I)
_TWITTER_HANDLE_RE = re.compile(r"^@?[A-Za-z0-9_]{1,15}$")
_FB_APP_ID_RE = re.compile(r"^\d{5,20}$")
# schema.org openingHours segment: optional day list, then HH:MM-HH:MM
_OH_SEGMENT_RE = re.compile(
    r"^(?:[MTWFS][a-z](?:[-,][MTWFS][a-z])*\s+)?"
    r"(?:[01]?\d|2[0-3]):[0-5]\d-(?:[01]?\d|2[0-3]):[0-5]\d$"
)
# site-relative path, one per line: /courses, /blog/post-1, /a/b/?x=1
_PATH_LINE_RE = re.compile(r"^/[\w\-./~%!$&'()*+,;=:@?#]*$")
# Cloudflare account ID — 32-char lowercase hex
_R2_ACCOUNT_ID_RE = re.compile(r"^[a-z0-9]{32}$")

# data:image/{png,jpeg,webp};base64,… uploads (same rules as the setup wizard)
_IMAGE_DATA_URL = re.compile(
    r"^data:image/(png|jpeg|webp);base64,(?P<data>.+)$", re.S
)
_IMAGE_EXT = {"png": "png", "jpeg": "jpg", "webp": "webp"}
_IMAGE_MAX_BYTES = 512 * 1024

# Where uploaded image settings are stored and served from:
# key → (uploads subdirectory, file stem, public serving path).
_IMAGE_TARGETS: dict[str, tuple[str, str, str]] = {
    "institute.logo_url": ("branding", "logo", "/api/branding/logo"),
    "institute.favicon_url": ("branding", "favicon", "/api/branding/favicon"),
    "seo.default_og_image": ("seo", "og-image", "/api/seo/og-image"),
}


class SettingValidationError(ValueError):
    """One or more PATCHed keys failed validation.

    ``errors`` maps setting key → human-readable message; the router turns it
    into a 422 detail payload.
    """

    def __init__(self, errors: dict[str, str]) -> None:
        super().__init__("; ".join(f"{k}: {v}" for k, v in errors.items()))
        self.errors = errors


@dataclass(frozen=True)
class SettingSpec:
    key: str
    group: str
    label: str
    # text | email | url | textarea | select | toggle | number | image | secret
    type: str
    description: str
    default: Any = None
    options: tuple[str, ...] = ()
    env_alias: str | None = None  # Settings attribute consulted before `default`
    max_length: int = 300
    number_min: float = 0
    number_max: float = 100
    # extra string check: geo_lat | geo_lng | opening_hours | twitter_handle
    # | fb_app_id | url_list | path_list | r2_prefix | r2_account_id
    format: str | None = None


_GROUPS: tuple[tuple[str, str, str], ...] = (
    (
        "institute",
        "Institute Profile",
        "Identity and contact details used across the site, emails and invoices.",
    ),
    (
        "academic",
        "Academic Defaults",
        "Baseline expectations applied to new batches and enrolments.",
    ),
    (
        "finance",
        "Finance Rules",
        "Payment terms used by invoicing, reminders and access control.",
    ),
    (
        "notifications",
        "Notification Defaults",
        "Which automated emails and alerts are switched on.",
    ),
    (
        "seo",
        "SEO Settings",
        "Search visibility — global meta, indexing controls, verification "
        "and analytics tags.",
    ),
    (
        "aio",
        "AIO Settings",
        "AI / answer-engine visibility — llms.txt, AI crawler policy and "
        "the facts answer engines read from the structured data.",
    ),
    (
        "sitemap",
        "Sitemap",
        "What the runtime-generated /sitemap.xml includes.",
    ),
    (
        "storage",
        "Storage / R2",
        "Cloudflare R2 object storage — connection credentials, the active "
        "bucket and the folder prefixes used for each upload type.",
    ),
)

_GROUP_META = {g[0]: (g[1], g[2]) for g in _GROUPS}

_BANDS = tuple(f"{b / 2:.1f}" for b in range(11, 19))  # 5.5 → 9.0

SPECS: tuple[SettingSpec, ...] = (
    # ── Institute Profile ────────────────────────────────────────────────
    SettingSpec(
        key="institute.name",
        group="institute",
        label="Institute name",
        type="text",
        description=(
            "Shown in the navbar, login screen, page titles, invoices and "
            "transactional emails."
        ),
        default="Bloom IELTS Academy",
        env_alias="institute_name",
        max_length=200,
    ),
    SettingSpec(
        key="institute.tagline",
        group="institute",
        label="Tagline",
        type="text",
        description=(
            "One-line promise shown on the login screen and used as the site "
            "meta description."
        ),
        default="",
        env_alias="institute_tagline",
        max_length=300,
    ),
    SettingSpec(
        key="institute.logo_url",
        group="institute",
        label="Logo",
        type="image",
        description=(
            "Brand mark in the admin navbar, public header and login page. "
            "PNG/JPEG/WebP up to 512KB."
        ),
        default=None,
        env_alias="institute_logo_url",
    ),
    SettingSpec(
        key="institute.favicon_url",
        group="institute",
        label="Favicon",
        type="image",
        description=(
            "Browser tab icon. Upload a square PNG/WebP — applied site-wide "
            "on next load."
        ),
        default=None,
    ),
    SettingSpec(
        key="institute.contact_email",
        group="institute",
        label="Contact email",
        type="email",
        description=(
            "Public contact address — shown on the site footer and used as "
            "the reply-to on student emails."
        ),
        default="hello@bloomielts.com",
    ),
    SettingSpec(
        key="institute.phone",
        group="institute",
        label="Phone",
        type="text",
        description="Front-desk number shown on the website and invoices.",
        default="",
        max_length=32,
    ),
    SettingSpec(
        key="institute.whatsapp",
        group="institute",
        label="WhatsApp number",
        type="text",
        description=(
            "Number used for enquiry alerts and admission follow-ups over "
            "WhatsApp."
        ),
        default="",
        max_length=32,
    ),
    SettingSpec(
        key="institute.address",
        group="institute",
        label="Address",
        type="text",
        description="Postal address printed on invoices and the contact page.",
        default="",
        max_length=500,
    ),
    SettingSpec(
        key="institute.website_url",
        group="institute",
        label="Website URL",
        type="url",
        description=(
            "Canonical public site URL — used in emails, sitemaps and SEO "
            "metadata."
        ),
        default="",
        max_length=500,
    ),
    SettingSpec(
        key="institute.timezone",
        group="institute",
        label="Timezone",
        type="select",
        description=(
            "Working timezone for schedules, attendance cut-offs and report "
            "dates."
        ),
        default="Europe/London",
        options=(
            "Europe/London",
            "Europe/Rome",
            "Asia/Kolkata",
            "Asia/Shanghai",
            "Asia/Dubai",
        ),
    ),
    SettingSpec(
        key="institute.currency",
        group="institute",
        label="Currency",
        type="select",
        description="Currency symbol used on fee displays, invoices and receipts.",
        default="GBP (£)",
        options=("GBP (£)", "EUR (€)", "USD ($)", "INR (₹)"),
    ),
    SettingSpec(
        key="institute.date_format",
        group="institute",
        label="Date format",
        type="select",
        description="How dates render in the admin console, emails and PDFs.",
        default="DD/MM/YYYY",
        options=("DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"),
    ),
    # ── Academic Defaults ────────────────────────────────────────────────
    SettingSpec(
        key="academic.default_target_band",
        group="academic",
        label="Default target band",
        type="select",
        description=(
            "Pre-filled target IELTS band for new admissions — counsellors "
            "can adjust per student."
        ),
        default="7.0",
        options=_BANDS,
    ),
    SettingSpec(
        key="academic.min_attendance",
        group="academic",
        label="Minimum attendance",
        type="select",
        description=(
            "Attendance floor before a student is flagged; drives the "
            "absence alert and mock-exam eligibility."
        ),
        default="80%",
        options=("70%", "75%", "80%", "85%", "90%"),
    ),
    SettingSpec(
        key="academic.mock_frequency",
        group="academic",
        label="Mock frequency",
        type="select",
        description=(
            "How often full mock exams are scheduled for running batches."
        ),
        default="Every 2 weeks",
        options=("Weekly", "Every 2 weeks", "Monthly"),
    ),
    SettingSpec(
        key="academic.placement_test_required",
        group="academic",
        label="Placement test required",
        type="toggle",
        description=(
            "When on, admissions hold until the student completes the "
            "placement test."
        ),
        default=True,
    ),
    # ── Finance Rules ────────────────────────────────────────────────────
    SettingSpec(
        key="finance.deposit",
        group="finance",
        label="Deposit to secure a place",
        type="select",
        description=(
            "Minimum upfront payment that confirms a seat in a batch."
        ),
        default="25%",
        options=("10%", "20%", "25%", "50%", "Full fee"),
    ),
    SettingSpec(
        key="finance.grace_period",
        group="finance",
        label="Payment grace period",
        type="select",
        description=(
            "Days after an invoice due date before an account is treated as "
            "overdue."
        ),
        default="14 days",
        options=("7 days", "14 days", "21 days", "30 days"),
    ),
    SettingSpec(
        key="finance.auto_payment_reminders",
        group="finance",
        label="Automatic payment reminders",
        type="toggle",
        description=(
            "Email/SMS nudges sent automatically before and after a due date."
        ),
        default=True,
    ),
    SettingSpec(
        key="finance.suspend_on_overdue",
        group="finance",
        label="Suspend access when overdue",
        type="toggle",
        description=(
            "When on, student portal access pauses once the grace period "
            "expires."
        ),
        default=True,
    ),
    SettingSpec(
        key="finance.invoice_prefix",
        group="finance",
        label="Invoice prefix",
        type="text",
        description="Prefix on invoice numbers, e.g. INV-0001.",
        default="INV-",
        max_length=20,
    ),
    SettingSpec(
        key="finance.tax_percent",
        group="finance",
        label="Tax / VAT %",
        type="number",
        description="Tax percentage added to invoice totals (0 = untaxed).",
        default=0,
        number_min=0,
        number_max=100,
    ),
    # ── Notification Defaults ────────────────────────────────────────────
    SettingSpec(
        key="notifications.welcome_email",
        group="notifications",
        label="Welcome email on enrolment",
        type="toggle",
        description=(
            "Send the welcome email with login details as soon as a student "
            "is enrolled."
        ),
        default=True,
    ),
    SettingSpec(
        key="notifications.mock_reminders",
        group="notifications",
        label="Mock exam reminders",
        type="toggle",
        description="Remind students before each scheduled mock exam.",
        default=True,
    ),
    SettingSpec(
        key="notifications.progress_reports",
        group="notifications",
        label="Monthly progress reports",
        type="toggle",
        description=(
            "Email a monthly progress summary to students and guardians."
        ),
        default=True,
    ),
    SettingSpec(
        key="notifications.teacher_absence_alert",
        group="notifications",
        label="Teacher absence alert",
        type="toggle",
        description=(
            "Alert the assigned teacher after a student misses the absence "
            "threshold."
        ),
        default=True,
    ),
    # ── SEO Settings ─────────────────────────────────────────────────────
    # Global meta
    SettingSpec(
        key="seo.site_title",
        group="seo",
        label="Site title",
        type="text",
        description=(
            "Default <title> for the public site — the homepage title and "
            "the template fallback."
        ),
        default="Bloom IELTS Academy",
        env_alias="institute_name",
        max_length=200,
    ),
    SettingSpec(
        key="seo.title_template",
        group="seo",
        label="Title template",
        type="text",
        description=(
            "Pattern for page titles — %page% is replaced with the page "
            "name, e.g. “%page% | Bloom Academy”."
        ),
        default="%page% | Bloom IELTS Academy",
        max_length=200,
    ),
    SettingSpec(
        key="seo.meta_description",
        group="seo",
        label="Meta description",
        type="textarea",
        description=(
            "Default search snippet shown under the title in results — "
            "keep it near 160 characters."
        ),
        default="",
        max_length=320,
    ),
    SettingSpec(
        key="seo.default_og_image",
        group="seo",
        label="Default share image",
        type="image",
        description=(
            "Fallback social-share image (og:image) for pages without "
            "their own. PNG/JPEG/WebP up to 512KB."
        ),
        default=None,
    ),
    SettingSpec(
        key="seo.meta_keywords",
        group="seo",
        label="Meta keywords",
        type="text",
        description=(
            "Optional comma-separated keywords — ignored by Google but "
            "still read by some smaller engines."
        ),
        default="",
        max_length=300,
    ),
    # Social sharing / Open Graph
    SettingSpec(
        key="seo.og_title",
        group="seo",
        label="OG title override",
        type="text",
        description=(
            "Title used in social-share cards — falls back to the resolved "
            "page title when empty."
        ),
        default="",
        max_length=200,
    ),
    SettingSpec(
        key="seo.og_description",
        group="seo",
        label="OG description override",
        type="textarea",
        description=(
            "Share-card description on Facebook/LinkedIn/WhatsApp — falls "
            "back to the meta description when empty."
        ),
        default="",
        max_length=320,
    ),
    SettingSpec(
        key="seo.twitter_card",
        group="seo",
        label="Twitter/X card type",
        type="select",
        description=(
            "Card layout on Twitter/X — summary_large_image renders the "
            "share image full-width."
        ),
        default="summary_large_image",
        options=("summary", "summary_large_image"),
    ),
    SettingSpec(
        key="seo.twitter_handle",
        group="seo",
        label="Twitter/X handle",
        type="text",
        description=(
            "Site handle for the twitter:site tag, e.g. @bloomielts."
        ),
        default="",
        max_length=20,
        format="twitter_handle",
    ),
    SettingSpec(
        key="seo.fb_app_id",
        group="seo",
        label="Facebook app ID",
        type="text",
        description=(
            "Numeric fb:app_id — only needed for Facebook domain insights."
        ),
        default="",
        max_length=30,
        format="fb_app_id",
    ),
    # Indexing & crawling
    SettingSpec(
        key="seo.indexing_enabled",
        group="seo",
        label="Allow search indexing",
        type="toggle",
        description=(
            "Master switch — off serves noindex meta and a disallow-all "
            "robots.txt. Keep staging off; enable at launch."
        ),
        default=True,
    ),
    SettingSpec(
        key="seo.robots_txt",
        group="seo",
        label="robots.txt content",
        type="textarea",
        description=(
            "Served live at /robots.txt while indexing is on. A Sitemap "
            "line is appended automatically when the sitemap is enabled."
        ),
        default="User-agent: *\nAllow: /\nDisallow: /admin/\n",
        max_length=4000,
    ),
    SettingSpec(
        key="seo.sitemap_enabled",
        group="seo",
        label="Auto sitemap.xml",
        type="toggle",
        description=(
            "Generate /sitemap.xml from the Website URL plus published "
            "CMS pages and posts."
        ),
        default=True,
    ),
    SettingSpec(
        key="seo.force_https",
        group="seo",
        label="Force HTTPS",
        type="toggle",
        description=(
            "Redirect http:// to https:// — switch on once SSL is live on "
            "the public domain. Enforced by the public site."
        ),
        default=False,
    ),
    SettingSpec(
        key="seo.canonical_host",
        group="seo",
        label="Canonical host redirect",
        type="select",
        description=(
            "Redirect one host form to the other so www and non-www do "
            "not split ranking. Uses Website URL as the base."
        ),
        default="No redirect",
        options=("No redirect", "Redirect to www", "Redirect to non-www"),
    ),
    # Verification & analytics
    SettingSpec(
        key="seo.google_site_verification",
        group="seo",
        label="Google site verification",
        type="text",
        description="Search Console verification token (meta tag content).",
        default="",
        max_length=200,
    ),
    SettingSpec(
        key="seo.bing_verification",
        group="seo",
        label="Bing verification",
        type="text",
        description="Bing Webmaster Tools token (msvalidate.01 meta tag).",
        default="",
        max_length=200,
    ),
    SettingSpec(
        key="seo.ga4_id",
        group="seo",
        label="GA4 measurement ID",
        type="text",
        description="Google Analytics 4 ID, e.g. G-XXXXXXX.",
        default="",
        max_length=50,
    ),
    SettingSpec(
        key="seo.gtm_id",
        group="seo",
        label="GTM container ID",
        type="text",
        description="Google Tag Manager container, e.g. GTM-XXXXXXX.",
        default="",
        max_length=50,
    ),
    SettingSpec(
        key="seo.fb_pixel_id",
        group="seo",
        label="Facebook Pixel ID",
        type="text",
        description="Meta Pixel numeric ID for ad tracking.",
        default="",
        max_length=50,
    ),
    SettingSpec(
        key="seo.ms_clarity_id",
        group="seo",
        label="Microsoft Clarity ID",
        type="text",
        description="Clarity project ID for session analytics.",
        default="",
        max_length=50,
    ),
    # Structured data (Schema.org)
    SettingSpec(
        key="seo.schema_type",
        group="seo",
        label="Organization schema type",
        type="select",
        description=(
            "Schema.org @type emitted site-wide from the institute profile. "
            "LocalBusiness additionally emits geo coordinates and opening "
            "hours."
        ),
        default="EducationalOrganization",
        options=("EducationalOrganization", "LocalBusiness"),
    ),
    SettingSpec(
        key="seo.geo_lat",
        group="seo",
        label="Latitude",
        type="text",
        description=(
            "Premises latitude in decimal degrees (LocalBusiness schema "
            "only), e.g. 51.5074."
        ),
        default="",
        max_length=20,
        format="geo_lat",
    ),
    SettingSpec(
        key="seo.geo_lng",
        group="seo",
        label="Longitude",
        type="text",
        description=(
            "Premises longitude in decimal degrees (LocalBusiness schema "
            "only), e.g. -0.1278."
        ),
        default="",
        max_length=20,
        format="geo_lng",
    ),
    SettingSpec(
        key="seo.opening_hours",
        group="seo",
        label="Opening hours",
        type="text",
        description=(
            "Opening hours in schema.org format (LocalBusiness only), e.g. "
            "Mo-Fr 09:00-18:00; Sa 10:00-14:00."
        ),
        default="",
        max_length=200,
        format="opening_hours",
    ),
    SettingSpec(
        key="seo.faq_schema_enabled",
        group="seo",
        label="Emit FAQPage schema",
        type="toggle",
        description=(
            "When on, pages whose CMS content defines FAQPage JSON-LD "
            "include it in the resolved schema payload."
        ),
        default=True,
    ),
    # ── AIO Settings (AI / answer-engine optimization) ───────────────────
    SettingSpec(
        key="aio.enabled",
        group="aio",
        label="Enable AI optimization",
        type="toggle",
        description=(
            "Master switch — when off, /llms.txt is not served, the "
            "AI-crawler policy is not added to robots.txt and the fields "
            "below stay out of the JSON-LD payload."
        ),
        default=True,
    ),
    SettingSpec(
        key="aio.crawler_policy",
        group="aio",
        label="AI crawler policy",
        type="select",
        description=(
            "How robots.txt treats AI crawlers — Allow all adds no rules, "
            "Block listed disallows every token below, Custom appends the "
            "raw rules box."
        ),
        default="Allow all",
        options=("Allow all", "Block listed", "Custom rules"),
    ),
    SettingSpec(
        key="aio.crawler_list",
        group="aio",
        label="AI crawler tokens",
        type="textarea",
        description=(
            "One crawler user-agent token per line — blocked in robots.txt "
            "when the policy is 'Block listed'. Prefilled with the major "
            "AI crawlers."
        ),
        default="\n".join(
            (
                "GPTBot",
                "ClaudeBot",
                "PerplexityBot",
                "Google-Extended",
                "CCBot",
                "Bytespider",
                "Applebot-Extended",
                "meta-externalagent",
            )
        ),
        max_length=2000,
    ),
    SettingSpec(
        key="aio.custom_robots",
        group="aio",
        label="Custom robots.txt rules",
        type="textarea",
        description=(
            "Raw lines appended to robots.txt when the policy is 'Custom "
            "rules' — e.g. a User-agent block with Allow/Disallow lines."
        ),
        default="",
        max_length=4000,
    ),
    SettingSpec(
        key="aio.llms_txt_enabled",
        group="aio",
        label="Serve llms.txt",
        type="toggle",
        description=(
            "Publish /llms.txt — the machine-readable site brief that "
            "answer engines and LLM crawlers read."
        ),
        default=True,
    ),
    SettingSpec(
        key="aio.llms_txt",
        group="aio",
        label="llms.txt override",
        type="textarea",
        description=(
            "Optional verbatim content for /llms.txt. Leave empty to "
            "auto-generate it from the site title, org summary, key facts "
            "and published CMS links."
        ),
        default="",
        max_length=8000,
    ),
    SettingSpec(
        key="aio.org_summary",
        group="aio",
        label="Organization summary",
        type="textarea",
        description=(
            "Factual 2–3 line description of the academy — becomes the "
            "JSON-LD description and the llms.txt summary answer engines "
            "quote."
        ),
        default="",
        max_length=500,
    ),
    SettingSpec(
        key="aio.key_facts",
        group="aio",
        label="Key facts",
        type="textarea",
        description=(
            "One fact per line (e.g. 'IELTS batches start every month') — "
            "listed as bullets in the auto-generated llms.txt."
        ),
        default="",
        max_length=2000,
    ),
    SettingSpec(
        key="aio.same_as",
        group="aio",
        label="SameAs profile URLs",
        type="textarea",
        description=(
            "One URL per line — official profiles (Facebook, LinkedIn, "
            "YouTube, Instagram…) emitted as JSON-LD sameAs."
        ),
        default="",
        max_length=2000,
        format="url_list",
    ),
    # ── Sitemap ──────────────────────────────────────────────────────────
    SettingSpec(
        key="sitemap.include_pages",
        group="sitemap",
        label="Include CMS pages",
        type="toggle",
        description="Published CMS pages appear as /{slug} in the sitemap.",
        default=True,
    ),
    SettingSpec(
        key="sitemap.include_posts",
        group="sitemap",
        label="Include blog posts",
        type="toggle",
        description="Published posts appear as /blog/{slug} in the sitemap.",
        default=True,
    ),
    SettingSpec(
        key="sitemap.extra_paths",
        group="sitemap",
        label="Extra paths",
        type="textarea",
        description=(
            "Additional site paths to list, one per line (e.g. /courses) — "
            "must start with '/'."
        ),
        default="",
        max_length=2000,
        format="path_list",
    ),
    # ── Storage / R2 ─────────────────────────────────────────────────────
    SettingSpec(
        key="storage.r2.enabled",
        group="storage",
        label="Store new uploads in R2",
        type="toggle",
        description=(
            "Required for CMS media. When credentials and a bucket are "
            "configured, image uploads are converted to WebP, stored in "
            "Cloudflare R2 and served via /api/media/serve/. When off or "
            "incomplete, uploads fail with an explicit storage error."
        ),
        default=False,
    ),
    SettingSpec(
        key="storage.r2.account_id",
        group="storage",
        label="R2 account ID",
        type="text",
        description=(
            "Cloudflare account ID — the S3 endpoint is "
            "https://<account-id>.r2.cloudflarestorage.com."
        ),
        default="",
        max_length=32,
        format="r2_account_id",
    ),
    SettingSpec(
        key="storage.r2.access_key_id",
        group="storage",
        label="R2 access key ID",
        type="text",
        description="Access key ID of the R2 API token.",
        default="",
        max_length=100,
    ),
    SettingSpec(
        key="storage.r2.secret_access_key",
        group="storage",
        label="R2 secret access key",
        type="secret",
        description=(
            "Secret of the R2 API token — never shown after saving; enter "
            "a new value to rotate it."
        ),
        default="",
        max_length=200,
    ),
    SettingSpec(
        key="storage.r2.bucket",
        group="storage",
        label="Active bucket",
        type="text",
        description="Bucket that receives new uploads — set from the storage admin page.",
        default="",
        max_length=63,
    ),
    SettingSpec(
        key="storage.r2.prefix_media",
        group="storage",
        label="Media prefix",
        type="text",
        description="Folder prefix for CMS media uploads (images for pages/posts).",
        default="media/",
        max_length=200,
        format="r2_prefix",
    ),
    SettingSpec(
        key="storage.r2.prefix_public_uploads",
        group="storage",
        label="Public uploads prefix",
        type="text",
        description="Folder prefix for public file uploads.",
        default="uploads/",
        max_length=200,
        format="r2_prefix",
    ),
    SettingSpec(
        key="storage.r2.prefix_files",
        group="storage",
        label="Files prefix",
        type="text",
        description="Folder prefix for internal/admin files.",
        default="files/",
        max_length=200,
        format="r2_prefix",
    ),
)

SPEC_BY_KEY = {spec.key: spec for spec in SPECS}


def _default_for(spec: SettingSpec, env: Settings) -> Any:
    """Resolved default: installer env alias wins, else the registry default."""
    if spec.env_alias:
        value = getattr(env, spec.env_alias, None)
        if value:
            return value
    return spec.default


def seed_rows(env: Settings | None = None) -> list[dict[str, Any]]:
    """Rows inserted by the migration / first boot — one per known key."""
    env = env or get_settings()
    now = datetime.now(UTC)
    return [
        {
            "key": spec.key,
            "value": _default_for(spec, env),
            "group": spec.group,
            "updated_by": None,
            "updated_at": now,
        }
        for spec in SPECS
    ]


def ensure_seeded(db: Session) -> None:
    """Insert rows for registry keys missing from the table. Idempotent."""
    existing = set(
        db.scalars(select(Setting.key).where(Setting.key.in_(SPEC_BY_KEY))).all()
    )
    missing = [spec.key for spec in SPECS if spec.key not in existing]
    if not missing:
        return
    env = get_settings()
    rows = [r for r in seed_rows(env) if r["key"] in missing]
    db.execute(pg_insert(Setting).values(rows).on_conflict_do_nothing())
    db.commit()


# ── resolution ───────────────────────────────────────────────────────────


def _item_payload(spec: SettingSpec, row: Setting | None, env: Settings) -> dict[str, Any]:
    value = row.value if row is not None else _default_for(spec, env)
    default = _default_for(spec, env)
    if spec.type == "secret":
        # Never return the stored secret — a fixed mask when one is set.
        value = SECRET_MASK if value else None
        default = SECRET_MASK if default else None
    source = "db" if (row is not None and row.updated_by is not None) else "env"
    return {
        "key": spec.key,
        "group": spec.group,
        "label": spec.label,
        "type": spec.type,
        "value": value,
        "default": default,
        "source": source,
        "options": list(spec.options) or None,
        "description": spec.description,
        "updated_at": row.updated_at.isoformat() if row is not None else None,
    }


def collect(db: Session) -> dict[str, Any]:
    """Full grouped payload for the admin settings page."""
    ensure_seeded(db)
    env = get_settings()
    rows = {row.key: row for row in db.scalars(select(Setting)).all()}
    groups = []
    for group_id, label, description in _GROUPS:
        items = [
            _item_payload(spec, rows.get(spec.key), env)
            for spec in SPECS
            if spec.group == group_id
        ]
        groups.append(
            {
                "id": group_id,
                "label": label,
                "description": description,
                "items": items,
            }
        )
    env_settings = get_settings()
    uploads = setup_service.UPLOADS_DIR
    return {
        "groups": groups,
        "platform": {
            "env": env_settings.api_env,
            "version": __version__,
            "storage": {"ok": uploads.is_dir() or _try_mkdir(uploads)},
            # Mail engine is a later carve-out (proposal A1) — report pending.
            "mail_engine": {"ok": False, "detail": "not configured yet"},
        },
    }


def _try_mkdir(path: Any) -> bool:
    try:
        path.mkdir(parents=True, exist_ok=True)
        return True
    except OSError:
        return False


def resolved_map(db: Session) -> dict[str, Any]:
    """key → effective value for consumers like /api/branding."""
    env = get_settings()
    try:
        ensure_seeded(db)
        rows = {row.key: row for row in db.scalars(select(Setting)).all()}
    except Exception:  # noqa: BLE001 - table may not exist pre-migration
        rows = {}
    return {
        spec.key: (rows[spec.key].value if spec.key in rows else _default_for(spec, env))
        for spec in SPECS
    }


# ── validation + update ──────────────────────────────────────────────────


def _invalid(errors: dict[str, str], key: str, message: str) -> None:
    errors[key] = message


def _check_format(spec: SettingSpec, value: str, errors: dict[str, str]) -> None:
    """Extra per-format checks for string settings (``spec.format``)."""
    fmt = spec.format
    if fmt in ("geo_lat", "geo_lng"):
        limit = 90 if fmt == "geo_lat" else 180
        try:
            num = float(value)
        except ValueError:
            num = float("nan")
        if not -limit <= num <= limit:
            _invalid(
                errors, spec.key, f"must be a number between -{limit} and {limit}"
            )
    elif fmt == "opening_hours":
        segments = [s.strip() for s in value.split(";") if s.strip()]
        if not segments or any(not _OH_SEGMENT_RE.match(s) for s in segments):
            _invalid(
                errors,
                spec.key,
                "use schema.org format, e.g. Mo-Fr 09:00-18:00; Sa 10:00-14:00",
            )
    elif fmt == "twitter_handle":
        if not _TWITTER_HANDLE_RE.match(value):
            _invalid(
                errors, spec.key, "must be a handle like @bloomielts (letters, digits, _)"
            )
    elif fmt == "fb_app_id":
        if not _FB_APP_ID_RE.match(value):
            _invalid(errors, spec.key, "must be a numeric app ID")
    elif fmt == "url_list":
        bad = [
            line
            for line in (s.strip() for s in value.splitlines())
            if line and not _URL_RE.match(line)
        ]
        if bad:
            _invalid(
                errors,
                spec.key,
                f"every line must be a valid http(s) URL — fix: {bad[0][:60]}",
            )
    elif fmt == "path_list":
        bad = [
            line
            for line in (s.strip() for s in value.splitlines())
            if line and not _PATH_LINE_RE.match(line)
        ]
        if bad:
            _invalid(
                errors,
                spec.key,
                f"every line must be a site path starting with '/' — fix: {bad[0][:60]}",
            )
    elif fmt == "r2_prefix":
        if (
            not value.endswith("/")
            or value.startswith("/")
            or ".." in value.split("/")
        ):
            _invalid(
                errors,
                spec.key,
                "must be a relative folder prefix ending in '/', e.g. media/",
            )
    elif fmt == "r2_account_id":
        # Becomes the S3 endpoint host — URL delimiters must be impossible.
        if not _R2_ACCOUNT_ID_RE.match(value):
            _invalid(
                errors, spec.key, "must be the 32-character Cloudflare account ID"
            )


def _validate(spec: SettingSpec, raw: Any, errors: dict[str, str]) -> Any:
    """Coerce/validate one PATCHed value; returns the stored value."""
    key = spec.key
    if spec.type == "toggle":
        if isinstance(raw, bool):
            return raw
        _invalid(errors, key, "must be true or false")
        return None
    if spec.type == "number":
        if (
            isinstance(raw, (int, float))
            and not isinstance(raw, bool)
            and spec.number_min <= raw <= spec.number_max
        ):
            return raw
        _invalid(
            errors,
            key,
            f"must be a number between {spec.number_min:g} and {spec.number_max:g}",
        )
        return None
    if spec.type == "select":
        if isinstance(raw, str) and raw in spec.options:
            return raw
        _invalid(errors, key, f"must be one of: {', '.join(spec.options)}")
        return None
    if spec.type == "image":
        if raw is None or raw == "":
            return None
        if isinstance(raw, str) and (
            _IMAGE_DATA_URL.match(raw)
            or raw.startswith("/")
            or _URL_RE.match(raw)
        ):
            return raw
        _invalid(errors, key, "must be an image upload (PNG/JPEG/WebP) or a URL")
        return None
    # text | email | url | textarea | secret
    if not isinstance(raw, str):
        _invalid(errors, key, "must be a string")
        return None
    value = raw.strip()
    if len(value) > spec.max_length:
        _invalid(errors, key, f"must be {spec.max_length} characters or fewer")
        return None
    if spec.type == "email" and value:
        try:
            _email_adapter.validate_python(value)
        except ValidationError:
            _invalid(errors, key, "must be a valid email address")
            return None
    if spec.type == "url" and value and not _URL_RE.match(value):
        _invalid(errors, key, "must be a valid http(s) URL")
        return None
    if spec.format and value:
        _check_format(spec, value, errors)
    return value


def _save_image(key: str, data_url: str) -> str:
    """Persist a data-URL upload under uploads/; return serving path."""
    subdir, name, serving = _IMAGE_TARGETS[key]
    match = _IMAGE_DATA_URL.match(data_url)
    if not match:
        raise ValueError("image must be a PNG, JPEG or WebP data URL")
    raw = base64.b64decode(match.group("data"), validate=True)
    if len(raw) > _IMAGE_MAX_BYTES:
        raise ValueError("image must be 512KB or smaller")
    dest = setup_service.UPLOADS_DIR / subdir
    dest.mkdir(parents=True, exist_ok=True)
    for old in dest.glob(f"{name}.*"):
        old.unlink()
    (dest / f"{name}.{_IMAGE_EXT[match.group(1)]}").write_bytes(raw)
    return serving


def _remove_image(key: str, value: Any) -> None:
    """Delete the stored upload once a setting stops pointing at it.

    The file under ``uploads/<subdir>/<name>.*`` is only kept while the
    stored value is the serving path itself; clears (``None``) and external
    URLs orphan it, and the serving endpoints must stop returning it.
    """
    subdir, name, serving = _IMAGE_TARGETS[key]
    if value == serving:
        return
    for old in (setup_service.UPLOADS_DIR / subdir).glob(f"{name}.*"):
        old.unlink()


def update(
    db: Session, changes: dict[str, Any], user: User
) -> dict[str, Any]:
    """Validate + upsert a bulk {key: value} update; returns fresh payload."""
    errors: dict[str, str] = {}
    validated: dict[str, Any] = {}
    for key, raw in changes.items():
        spec = SPEC_BY_KEY.get(key)
        if spec is None:
            _invalid(errors, key, "unknown setting")
            continue
        if spec.type == "secret" and (
            raw is None or raw == "" or raw == SECRET_MASK
        ):
            # Masked read-back or an empty field = keep the stored secret.
            continue
        value = _validate(spec, raw, errors)
        if key not in errors:
            validated[key] = value
    if errors:
        raise SettingValidationError(errors)

    now = datetime.now(UTC)
    for key, value in validated.items():
        if SPEC_BY_KEY[key].type == "image":
            if isinstance(value, str) and _IMAGE_DATA_URL.match(value):
                value = _save_image(key, value)
            else:
                _remove_image(key, value)
        row = db.get(Setting, key)
        if row is None:
            row = Setting(key=key, group=SPEC_BY_KEY[key].group)
            db.add(row)
        row.value = value
        row.updated_by = user.id
        row.updated_at = now
    db.commit()
    logger.info(
        "settings updated by %s (%s): %s",
        user.email,
        user.id,
        ", ".join(sorted(validated)),
    )
    return collect(db)


def write_values(db: Session, changes: dict[str, Any], user: User) -> None:
    """Direct upsert for service-to-service writes (e.g. the R2 connect /
    disconnect flows in ``routers.storage``). Unlike ``update`` it bypasses
    the secret-mask no-op rule — callers always pass real values."""
    now = datetime.now(UTC)
    for key, value in changes.items():
        spec = SPEC_BY_KEY.get(key)
        if spec is None:
            raise KeyError(f"unknown setting: {key}")
        row = db.get(Setting, key)
        if row is None:
            row = Setting(key=key, group=spec.group)
            db.add(row)
        row.value = value
        row.updated_by = user.id
        row.updated_at = now
    db.commit()


def reset(db: Session, user: User) -> dict[str, Any]:
    """Restore every key to its env/prototype default (clears overrides)."""
    env = get_settings()
    rows = {row.key: row for row in db.scalars(select(Setting)).all()}
    now = datetime.now(UTC)
    for spec in SPECS:
        row = rows.get(spec.key)
        if row is None:
            row = Setting(key=spec.key, group=spec.group)
            db.add(row)
        row.value = _default_for(spec, env)
        if spec.type == "image":
            _remove_image(spec.key, row.value)
        row.updated_by = None
        row.updated_at = now
    db.commit()
    logger.info("settings reset to defaults by %s (%s)", user.email, user.id)
    return collect(db)


# ── redis cache ──────────────────────────────────────────────────────────


def get_cached(redis: Redis | None) -> dict[str, Any] | None:
    if redis is None:
        return None
    try:
        import json

        raw = redis.get(CACHE_KEY)
        return json.loads(raw) if raw else None
    except Exception:  # noqa: BLE001 - cache failure must not break reads
        return None


def set_cached(redis: Redis | None, payload: dict[str, Any]) -> None:
    if redis is None:
        return
    try:
        import json

        redis.set(CACHE_KEY, json.dumps(payload), ex=CACHE_TTL_SECONDS)
    except Exception:  # noqa: BLE001
        pass


def invalidate(redis: Redis | None) -> None:
    if redis is None:
        return
    try:
        redis.delete(CACHE_KEY)
    except Exception:  # noqa: BLE001
        pass
