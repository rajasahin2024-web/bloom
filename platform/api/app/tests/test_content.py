"""Tests for the public content API — home page seeding and typed sections.

Integration tests run against the local docker stack when it's up (same
convention as test_setup.py / test_settings.py).
"""

from __future__ import annotations

import json
import socket
import uuid
from collections.abc import Generator
from datetime import UTC, datetime, timedelta
from pathlib import Path

import psycopg
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select

from app.core.database import get_db
from app.main import app
from app.models.cms import CmsPage
from app.models.enums import CmsStatus
from app.routers.content import _PAGE_SEEDS, _ensure_page
from app.services import section_schemas

SITE_SLUGS = [
    "home",
    "ielts",
    "platform",
    "courses",
    "results",
    "abroad",
    "medical",
    "blog",
    "about",
    "careers",
    "contact",
    "login",
    "packages",
    "privacy",
    "terms",
    "404",
]

client = TestClient(app)

PG_HOST = "localhost"
PG_PORT = 5433
PG_DB = "bloom_test"
PG_USER = "bloom"
PG_PASSWORD = "bloom_dev_password"


def _infra_up() -> bool:
    try:
        socket.create_connection((PG_HOST, PG_PORT), timeout=1).close()
        return True
    except OSError:
        return False


requires_infra = pytest.mark.skipif(
    not _infra_up(), reason="local docker stack is not running"
)


def _pg() -> psycopg.Connection[object]:
    return psycopg.connect(
        host=PG_HOST,
        port=PG_PORT,
        dbname=PG_DB,
        user=PG_USER,
        password=PG_PASSWORD,
        autocommit=True,
    )


@pytest.fixture
def db_session() -> Generator[object, None, None]:
    gen = get_db()
    db = next(gen)
    yield db
    gen.close()


@pytest.fixture(autouse=True)
def _cleanup_site_pages() -> Generator[None, None, None]:
    yield
    if not _infra_up():
        return
    conn = _pg()
    for slug in [*SITE_SLUGS, "site-chrome"]:
        conn.execute("DELETE FROM cms_pages WHERE slug = %s", (slug,))
    conn.close()


def _ensure_home_page(db: object) -> object:
    """Back-compat wrapper for existing home-seeding tests."""
    return _ensure_page(db, "home")  # type: ignore[arg-type]


@requires_infra
def test_get_home_page_returns_typed_sections() -> None:
    resp = client.get("/api/content/pages/home")
    assert resp.status_code == 200, resp.text
    body = resp.json()
    assert body["slug"] == "home"
    sections = body["sections"]
    assert sections is not None
    assert len(sections) > 0
    for section in sections:
        assert "props" in section
        assert isinstance(section["props"], dict)
    assert section_schemas.is_typed_section(sections[0]) is True


@requires_infra
def test_seed_idempotency_preserves_typed_sections(
    db_session: object,
) -> None:
    _ensure_home_page(db_session)
    row = db_session.execute(  # type: ignore[attr-defined]
        select(CmsPage).where(CmsPage.slug == "home")
    ).scalar_one()
    original_sections = row.sections
    assert original_sections is not None
    assert len(original_sections) > 0

    # Mutate the persisted sections to prove the second call doesn't overwrite.
    row.sections = [
        {
            "id": "custom",
            "label": "Custom",
            "type": "cta_strip",
            "enabled": True,
            "animation": None,
            "props": {
                "heading": "custom heading",
                "body": "custom body",
                "cta": {"label": "go", "href": "/go"},
            },
        }
    ]
    db_session.commit()  # type: ignore[attr-defined]

    _ensure_home_page(db_session)
    db_session.refresh(row)  # type: ignore[attr-defined]
    assert row.sections is not None
    seed_path = Path(__file__).resolve().parents[1] / "seed" / "home_sections.json"
    seed = json.loads(seed_path.read_text(encoding="utf-8"))
    assert len(row.sections) == 1 + len(seed["sections"])
    assert row.sections[0]["id"] == "custom"
    assert row.sections[0]["props"]["heading"] == "custom heading"
    assert len({section["id"] for section in row.sections}) == len(row.sections)

    _ensure_home_page(db_session)
    db_session.refresh(row)  # type: ignore[attr-defined]
    assert row.sections is not None
    assert len(row.sections) == 1 + len(seed["sections"])


@requires_infra
def test_page_bundle_returns_page_and_chrome_in_one_payload() -> None:
    resp = client.get("/api/content/page-bundle/home")
    assert resp.status_code == 200, resp.text
    body = resp.json()
    assert body["page"]["slug"] == "home"
    assert body["page"]["sections"]
    assert body["chrome"]["nav"]["brand"]["name"]
    assert body["chrome"]["footer"]["copyright"]
    assert body["chrome_page"]["slug"] == "site-chrome"
    chrome_types = {section["type"] for section in body["chrome_page"]["sections"]}
    assert {"announcement_bar", "nav", "footer"} <= chrome_types


@requires_infra
def test_site_chrome_database_edits_drive_public_chrome(db_session: object) -> None:
    row = _ensure_page(db_session, "site-chrome")  # type: ignore[arg-type]
    assert row is not None
    assert row.sections is not None
    sections = [dict(section) for section in row.sections]
    for section in sections:
        if section["type"] == "nav":
            section["props"] = {
                **section["props"],
                "brand": {**section["props"]["brand"], "name": "Edited Bloom"},
            }
        if section["type"] == "announcement_bar":
            section["enabled"] = False
            section["props"] = {**section["props"], "text": "Edited announcement"}
    row.sections = sections
    db_session.commit()  # type: ignore[attr-defined]

    resp = client.get("/api/content/site-chrome")
    assert resp.status_code == 200, resp.text
    assert resp.json()["nav"]["brand"]["name"] == "Edited Bloom"
    assert resp.json()["banner"]["text"] == "Edited announcement"
    assert resp.json()["banner"]["on"] is False

    bundle = client.get("/api/content/page-bundle/home")
    assert bundle.status_code == 200, bundle.text
    assert bundle.json()["chrome"]["nav"]["brand"]["name"] == "Edited Bloom"
    assert bundle.json()["chrome"]["banner"]["on"] is False


@requires_infra
def test_site_chrome_migration_restores_static_nav_parity_without_reordering(
    db_session: object,
) -> None:
    seed_path = Path(__file__).resolve().parents[1] / "seed" / "site_chrome_sections.json"
    seed = json.loads(seed_path.read_text(encoding="utf-8"))
    seed_nav = next(section for section in seed["sections"] if section["type"] == "nav")
    links_without_contact = [
        dict(link)
        for link in seed_nav["props"]["links"]
        if link["href"] != "/contact"
    ]
    mobile_without_careers = [
        dict(link)
        for link in seed_nav["props"]["mobile_links"]
        if link["href"] != "/careers"
    ]
    row = CmsPage(
        slug="site-chrome",
        title="Shared site chrome",
        status=CmsStatus.published,
        sections=[
            {
                "id": "site_nav",
                "label": "Site navigation",
                "type": "nav",
                "enabled": True,
                "animation": None,
                "props": {
                    **seed_nav["props"],
                    "links": links_without_contact,
                    "mobile_links": mobile_without_careers,
                },
            }
        ],
    )
    db_session.add(row)  # type: ignore[attr-defined]
    db_session.commit()  # type: ignore[attr-defined]

    _ensure_page(db_session, "site-chrome")  # type: ignore[arg-type]
    db_session.refresh(row)  # type: ignore[attr-defined]
    assert row.sections is not None
    nav = next(section for section in row.sections if section["type"] == "nav")
    links = nav["props"]["links"]
    assert [link["href"] for link in links[:-1]] == [
        link["href"] for link in links_without_contact
    ]
    assert links[-1] == {"label": "Contact", "href": "/contact"}
    mobile_hrefs = [link["href"] for link in nav["props"]["mobile_links"]]
    assert mobile_hrefs[-3:] == ["/about", "/careers", "/contact"]
    assert nav["props"]["_seed_nav_static_parity_migrated"] is True

    updated_sections = json.loads(json.dumps(row.sections))
    updated_nav = next(section for section in updated_sections if section["type"] == "nav")
    updated_nav["props"]["links"] = links[:-1]
    updated_nav["props"]["mobile_links"] = [
        link
        for link in updated_nav["props"]["mobile_links"]
        if link["href"] != "/careers"
    ]
    row.sections = updated_sections
    db_session.commit()  # type: ignore[attr-defined]
    _ensure_page(db_session, "site-chrome")  # type: ignore[arg-type]
    db_session.refresh(row)  # type: ignore[attr-defined]
    assert row.sections is not None
    nav = next(section for section in row.sections if section["type"] == "nav")
    assert "/contact" not in [link["href"] for link in nav["props"]["links"]]
    assert "/careers" not in [link["href"] for link in nav["props"]["mobile_links"]]


@requires_infra
def test_site_chrome_migration_restores_footer_parity_only_for_untouched_seed_columns(
    db_session: object,
) -> None:
    legacy_columns = [
        {
            "heading": "Courses",
            "links": [
                {"label": "IELTS Academic", "href": "/courses"},
                {"label": "IELTS General Training", "href": "/courses"},
                {"label": "TOEFL iBT", "href": "/courses"},
                {"label": "PTE Academic", "href": "/courses"},
                {"label": "OET · Medical English", "href": "/medical"},
                {"label": "General English", "href": "/courses"},
            ],
        },
        {
            "heading": "Academy",
            "links": [
                {"label": "About Bloom", "href": "/custom-about"},
                {"label": "How we teach", "href": "/ielts#how"},
                {"label": "Academic staff", "href": "/about#staff"},
                {"label": "Results", "href": "/results"},
                {"label": "Our reach", "href": "/about#reach"},
                {"label": "Blog", "href": "/blog"},
            ],
        },
        {
            "heading": "Platform",
            "links": [
                {"label": "Free placement test", "href": "/login?mode=signup"},
                {"label": "The School", "href": "/platform"},
                {"label": "Writing Lab", "href": "/platform"},
                {"label": "Study abroad", "href": "/abroad"},
                {"label": "Student sign in", "href": "/login"},
                {"label": "Site admin", "href": "/admin"},
            ],
        },
    ]
    row = CmsPage(
        slug="site-chrome",
        title="Shared site chrome",
        status=CmsStatus.published,
        sections=[
            {
                "id": "site_footer",
                "label": "Site footer",
                "type": "footer",
                "enabled": True,
                "animation": None,
                "props": {
                    "columns": legacy_columns,
                    "copyright": "© test",
                },
            }
        ],
    )
    db_session.add(row)  # type: ignore[attr-defined]
    db_session.commit()  # type: ignore[attr-defined]

    _ensure_page(db_session, "site-chrome")  # type: ignore[arg-type]
    db_session.refresh(row)  # type: ignore[attr-defined]
    assert row.sections is not None
    footer = next(section for section in row.sections if section["type"] == "footer")
    columns = {column["heading"]: column["links"] for column in footer["props"]["columns"]}
    assert columns["Courses"][0] == {
        "label": "IELTS Academic & General",
        "href": "/courses#catalogue",
    }
    assert columns["Courses"][-1] == {
        "label": "Individual services",
        "href": "/packages#services",
    }
    assert columns["Academy"][0] == {"label": "About Bloom", "href": "/custom-about"}
    assert columns["Platform"][-1] == {"label": "Staff portal", "href": "/admin"}
    assert footer["props"]["utility_links"] == [
        {"label": "Privacy", "href": "/privacy"},
        {"label": "Terms", "href": "/terms"},
        {"label": "Careers", "href": "/careers"},
    ]
    assert footer["props"]["_seed_footer_prototype_parity_migrated"] is True

    updated_sections = json.loads(json.dumps(row.sections))
    updated_footer = next(section for section in updated_sections if section["type"] == "footer")
    updated_footer["props"]["columns"] = legacy_columns
    row.sections = updated_sections
    db_session.commit()  # type: ignore[attr-defined]
    _ensure_page(db_session, "site-chrome")  # type: ignore[arg-type]
    db_session.refresh(row)  # type: ignore[attr-defined]
    assert row.sections is not None
    footer = next(section for section in row.sections if section["type"] == "footer")
    columns = {column["heading"]: column["links"] for column in footer["props"]["columns"]}
    assert columns["Courses"][0] == {"label": "IELTS Academic", "href": "/courses"}


@requires_infra
def test_seed_merge_fills_new_interactive_props_without_overwriting_edits(
    db_session: object,
) -> None:
    row = CmsPage(
        slug="home",
        title="Home",
        status=CmsStatus.published,
        sections=[
            {
                "id": "hero",
                "label": "Hero",
                "type": "home_hero_interactive",
                "enabled": True,
                "animation": None,
                "props": {"headingStart": "Admin edited heading"},
            }
        ],
    )
    db_session.add(row)  # type: ignore[attr-defined]
    db_session.commit()  # type: ignore[attr-defined]

    _ensure_home_page(db_session)
    db_session.refresh(row)  # type: ignore[attr-defined]
    assert row.sections is not None
    props = row.sections[0]["props"]
    assert props["headingStart"] == "Admin edited heading"
    assert props["rotatingPhrases"]
    assert props["teacherPhotoUrl"]


@requires_infra
def test_seed_merge_fills_nested_editor_keys_without_overwriting_edits(
    db_session: object,
) -> None:
    row = CmsPage(
        slug="home",
        title="Home",
        status=CmsStatus.published,
        sections=[
            {
                "id": "sec_difference",
                "label": "Difference",
                "type": "rich_block",
                "enabled": True,
                "animation": None,
                "props": {
                    "side": {
                        "kind": "feedback",
                        "wrong": "Admin edited sentence",
                    }
                },
            }
        ],
    )
    db_session.add(row)  # type: ignore[attr-defined]
    db_session.commit()  # type: ignore[attr-defined]

    _ensure_home_page(db_session)
    db_session.refresh(row)  # type: ignore[attr-defined]
    assert row.sections is not None
    difference = next(section for section in row.sections if section["id"] == "sec_difference")
    side = difference["props"]["side"]
    assert side["wrong"] == "Admin edited sentence"
    assert side["wrong_label"] == "What you wrote"
    assert side["bands_label"] == "Your bands"
    assert side["bands"]


@requires_infra
def test_home_migration_corrects_exact_legacy_prototype_content_and_animation(
    db_session: object,
) -> None:
    legacy_founded_body = (
        "Bloom began as three separate teaching practices — one in Muscat, one in Milan "
        "and one in Shanghai — run by examiners who kept meeting the same problem: "
        "students who understood English but could not show it under exam conditions. "
        "In 2025 the three merged and moved their operations to Bengaluru, India, "
        "where the academy is now headquartered."
    )
    row = CmsPage(
        slug="home",
        title="Home",
        status=CmsStatus.published,
        sections=[
            {
                "id": "sec_founded",
                "label": "Founded",
                "type": "rich_block",
                "enabled": True,
                "animation": None,
                "props": {
                    "body": legacy_founded_body,
                    "cards": [
                        {
                            "title": "Bengaluru, India",
                            "body": "Headquarters",
                            "icon": "🇮🇳",
                            "href": "/about",
                        }
                    ],
                },
            },
            {
                "id": "sec_universities",
                "label": "Universities",
                "type": "university_grid",
                "enabled": True,
                "animation": {"type": "marquee-ltr", "speed_s": 30},
                "props": {"heading": "Admin edited heading", "universities": []},
            },
            {
                "id": "sec_pricing",
                "label": "Pricing",
                "type": "pricing_tiers",
                "enabled": True,
                "animation": None,
                "props": {
                    "heading": "Pricing",
                    "tiers": [
                        {
                            "name": "Core",
                            "price": "£190",
                            "period": "month",
                            "features": [
                                "All School notes, audio and lectures",
                                "Vocabulary and grammar trainers",
                                "Two mock exams a month",
                                "Group classes, three a week",
                            ],
                            "cta_label": "Choose Core",
                            "cta_href": "/login?mode=signup&plan=CORE",
                            "highlighted": False,
                        },
                        {
                            "name": "Plus",
                            "price": "£999",
                            "period": "month",
                            "features": ["Admin custom feature"],
                            "cta_label": "Choose Plus",
                            "cta_href": "/login?mode=signup&plan=PLUS",
                            "highlighted": True,
                        },
                    ],
                },
            },
            {
                "id": "sec_faculty",
                "label": "Faculty",
                "type": "staff_cards",
                "enabled": True,
                "animation": None,
                "props": {
                    "staff": [
                        {
                            "name": "Meriam Friaa",
                            "slot": "leader-meriam",
                            "photo_url": "",
                            "lead": True,
                        },
                        {
                            "name": "Dr. Elena Marchetti",
                            "slot": "staff-em",
                            "photo_url": "",
                            "lead": False,
                        },
                    ]
                },
            },
            {
                "id": "sec_life",
                "label": "Life",
                "type": "life",
                "enabled": True,
                "animation": None,
                "props": {
                    "heading": "Life",
                    "gallery": [
                        {"caption": "Results day — Bengaluru · July 2026", "media_url": ""}
                    ],
                },
            },
            {
                "id": "sec_contact",
                "label": "Contact",
                "type": "contact",
                "enabled": True,
                "animation": None,
                "props": {
                    "_seed_prototype_content_migrated": True,
                    "phone": "+91 80 4718 2260",
                    "address": "Prestige Tech Park, Marathahalli, Bengaluru 560103, India",
                },
            },
        ],
    )
    db_session.add(row)  # type: ignore[attr-defined]
    db_session.commit()  # type: ignore[attr-defined]

    _ensure_home_page(db_session)
    db_session.refresh(row)  # type: ignore[attr-defined]
    assert row.sections is not None
    by_id = {section["id"]: section for section in row.sections}

    founded = by_id["sec_founded"]["props"]
    assert "Bengaluru" not in founded["body"]
    assert "<strong>Muscat</strong>" in founded["body"]
    assert founded["cards"][0]["title"] == "Chhatrapati Sambhajinagar, India"

    universities = by_id["sec_universities"]
    assert universities["animation"]["type"] == "fade"
    assert universities["props"]["heading"] == "Admin edited heading"
    assert universities["props"]["_seed_prototype_animation_migrated"] is True

    pricing = by_id["sec_pricing"]["props"]["tiers"]
    assert pricing[0]["price"] == "€79"
    assert pricing[0]["period"] == "/ month"
    assert len(pricing[0]["features"]) == 6
    assert pricing[1]["price"] == "£999"
    assert pricing[1]["features"] == ["Admin custom feature"]

    faculty = by_id["sec_faculty"]["props"]["staff"]
    assert faculty[0]["photo_url"] == ""
    assert faculty[1]["photo_url"] == "/site/staff-em.webp"

    life = by_id["sec_life"]["props"]["gallery"]
    assert life[0]["caption"] == "Results day — Chhatrapati Sambhajinagar · July 2026"

    contact = by_id["sec_contact"]["props"]
    assert contact["phone"] == "+91 240 471 8226"
    assert contact["address"].startswith("8th Floor, 7 Hills")


@requires_infra
def test_legacy_home_row_migrates_to_interactive_seed_and_recoverable_retirement(
    db_session: object,
) -> None:
    row = CmsPage(
        slug="home",
        title="Home",
        status=CmsStatus.published,
        sections=[
            {
                "id": "hero",
                "label": "Hero",
                "type": "hero",
                "enabled": True,
                "animation": None,
                "props": {"headline": "Admin edited legacy headline"},
            },
            {
                "id": "sec_destinations",
                "label": "Destinations",
                "type": "destinations",
                "enabled": True,
                "animation": None,
                "props": {"heading": "Admin edited destinations", "items": []},
            },
            {
                "id": "sec_what",
                "label": "What",
                "type": "rich_block",
                "enabled": True,
                "animation": None,
                "props": {},
            },
        ],
    )
    db_session.add(row)  # type: ignore[attr-defined]
    db_session.commit()  # type: ignore[attr-defined]

    _ensure_home_page(db_session)
    db_session.refresh(row)  # type: ignore[attr-defined]
    assert row.sections is not None
    by_id = {section["id"]: section for section in row.sections}
    assert by_id["hero"]["type"] == "home_hero_interactive"
    assert by_id["hero"]["props"]["headline"] == "Admin edited legacy headline"
    assert by_id["hero"]["props"]["headingStart"]
    assert by_id["sec_stats"]["type"] == "stats_strip"
    assert by_id["sec_stats"]["props"]["destinations_title"] == "Our students go on to"
    assert any(
        item.get("name") == "University of Manchester"
        for item in by_id["sec_stats"]["props"]["destinations"]
    )
    assert by_id["sec_journey"]["type"] == "journey"
    assert by_id["sec_stories_scroll"]["type"] == "testimonial_scroll"
    assert by_id["sec_course_rail"]["type"] == "course_rail"
    assert by_id["sec_where_next"]["type"] == "where_next"
    assert by_id["sec_destinations"]["deleted_at"]
    assert by_id["sec_destinations"]["props"]["_seed_retired"] is True
    assert by_id["sec_destinations"]["props"]["heading"] == "Admin edited destinations"

    ids = [section["id"] for section in row.sections]
    assert ids.index("sec_stats") < ids.index("sec_journey") < ids.index("sec_what")

    restored = dict(by_id["sec_destinations"])
    restored.pop("deleted_at", None)
    row.sections = [
        restored if section["id"] == "sec_destinations" else section
        for section in row.sections
    ]
    db_session.commit()  # type: ignore[attr-defined]
    _ensure_home_page(db_session)
    db_session.refresh(row)  # type: ignore[attr-defined]
    assert row.sections is not None
    by_id = {section["id"]: section for section in row.sections}
    assert "deleted_at" not in by_id["sec_destinations"]


@requires_infra
def test_ensure_home_page_reseeds_old_html_format(
    db_session: object,
) -> None:
    row = CmsPage(
        slug="home",
        title="Old Home",
        status=CmsStatus.published,
        sections=[
            {"id": "old", "label": "Old", "type": "section", "enabled": True, "html": "<p>old</p>"}
        ],
    )
    db_session.add(row)  # type: ignore[attr-defined]
    db_session.commit()  # type: ignore[attr-defined]

    _ensure_home_page(db_session)
    db_session.refresh(row)  # type: ignore[attr-defined]
    assert row.sections is not None
    assert section_schemas.is_typed_section(row.sections[0]) is True
    assert row.sections[0].get("html") is None


def test_seed_file_has_typed_sections() -> None:
    seed_path = Path(__file__).resolve().parents[1] / "seed" / "home_sections.json"
    seed = json.loads(seed_path.read_text(encoding="utf-8"))
    assert section_schemas.is_typed_section(seed["sections"][0]) is True
    errors = section_schemas.validate_sections(seed["sections"])
    assert errors == []
    interactive = {
        section["id"]: section
        for section in seed["sections"]
        if section["type"]
        in {"home_hero_interactive", "journey", "testimonial_scroll", "course_rail"}
    }
    assert interactive["hero"]["props"]["rotatingPhrases"]
    assert interactive["hero"]["props"]["teacherPhotoUrl"]
    assert interactive["sec_journey"]["props"]["steps"]
    assert interactive["sec_stories_scroll"]["props"]["testimonials"]
    assert interactive["sec_course_rail"]["props"]["courses"]


def test_seed_home_has_no_nav_footer_sections() -> None:
    """Nav/footer live in the shared site-chrome, not per-page sections."""
    seed_path = Path(__file__).resolve().parents[1] / "seed" / "home_sections.json"
    seed = json.loads(seed_path.read_text(encoding="utf-8"))
    types = [s["type"] for s in seed["sections"]]
    assert "nav" not in types
    assert "footer" not in types


def test_site_chrome_seed_loads() -> None:
    chrome_path = Path(__file__).resolve().parents[1] / "seed" / "site_chrome.json"
    chrome = json.loads(chrome_path.read_text(encoding="utf-8"))
    assert "nav" in chrome and "footer" in chrome
    assert chrome["nav"]["brand"]["name"]
    assert chrome["nav"]["links"]
    assert chrome["nav"]["mobile_links"]
    assert chrome["footer"]["columns"]
    assert chrome["footer"]["copyright"]

    editable_path = Path(__file__).resolve().parents[1] / "seed" / "site_chrome_sections.json"
    editable = json.loads(editable_path.read_text(encoding="utf-8"))
    assert {section["type"] for section in editable["sections"]} == {
        "announcement_bar",
        "nav",
        "footer",
    }
    assert section_schemas.validate_sections(editable["sections"]) == []


@requires_infra
def test_get_site_chrome_endpoint() -> None:
    resp = client.get("/api/content/site-chrome")
    assert resp.status_code == 200, resp.text
    body = resp.json()
    assert body["nav"]["brand"]["name"] == "Bloom"
    assert body["footer"]["copyright"]


# ── TEC-134: the 11 new prototype pages ──────────────────────────────

NEW_PAGE_SLUGS = [s for s in SITE_SLUGS if s != "home"]


@pytest.mark.parametrize("slug", NEW_PAGE_SLUGS)
def test_seed_file_validates(slug: str) -> None:
    """Every bundled page seed carries only typed, schema-valid sections."""
    seed_path = Path(__file__).resolve().parents[1] / "seed" / f"{slug}_sections.json"
    seed = json.loads(seed_path.read_text(encoding="utf-8"))
    assert seed["slug"] == slug
    assert seed["title"]
    assert seed["sections"], f"{slug}: no sections"
    for section in seed["sections"]:
        assert section_schemas.is_typed_section(section) is True
    assert section_schemas.validate_sections(seed["sections"]) == []


@requires_infra
@pytest.mark.parametrize("slug", SITE_SLUGS)
def test_get_page_returns_typed_sections(slug: str) -> None:
    resp = client.get(f"/api/content/pages/{slug}")
    assert resp.status_code == 200, f"{slug}: {resp.text}"
    body = resp.json()
    assert body["slug"] == slug
    sections = body["sections"]
    assert sections is not None and len(sections) > 0
    for section in sections:
        assert "props" in section
        assert isinstance(section["props"], dict)
        assert section["type"] in section_schemas.SECTION_TYPES
    # Persisted content must stay schema-valid end to end.
    assert section_schemas.validate_sections(sections) == []


@requires_infra
def test_new_pages_seeded_idempotently(db_session: object) -> None:
    """Seeding a page twice must not overwrite admin-edited typed sections."""
    _ensure_page(db_session, "ielts")  # type: ignore[arg-type]
    row = db_session.execute(  # type: ignore[attr-defined]
        select(CmsPage).where(CmsPage.slug == "ielts")
    ).scalar_one()
    assert row.sections and section_schemas.is_typed_section(row.sections[0])
    row.sections = [
        {
            "id": "custom",
            "label": "Custom",
            "type": "cta_strip",
            "enabled": True,
            "animation": None,
            "props": {
                "heading": "custom heading",
                "body": "custom body",
                "cta": {"label": "go", "href": "/go"},
            },
        }
    ]
    db_session.commit()  # type: ignore[attr-defined]
    _ensure_page(db_session, "ielts")  # type: ignore[arg-type]
    db_session.refresh(row)  # type: ignore[attr-defined]
    assert len(row.sections) == 1
    assert row.sections[0]["id"] == "custom"


@requires_infra
def test_ielts_partial_seed_row_backfills_missing_sections(db_session: object) -> None:
    """A pre-launch partial IELTS row gains the missing prototype sections once,
    while its existing admin-edited content remains authoritative."""
    seed_path = Path(__file__).resolve().parents[1] / "seed" / "ielts_sections.json"
    seed = json.loads(seed_path.read_text(encoding="utf-8"))
    first = json.loads(json.dumps(seed["sections"][0]))
    first["props"]["heading"] = "Admin edited IELTS hero"
    first["props"].pop("exam_stage", None)
    row = CmsPage(
        slug="ielts",
        title=seed["title"],
        status=CmsStatus.published,
        published_at=datetime.now(UTC),
        meta_description=seed["meta_description"],
        sections=[first],
    )
    db_session.add(row)  # type: ignore[attr-defined]
    db_session.commit()  # type: ignore[attr-defined]

    _ensure_page(db_session, "ielts")  # type: ignore[arg-type]
    db_session.refresh(row)  # type: ignore[attr-defined]
    assert row.sections is not None

    assert [section["id"] for section in row.sections] == [
        section["id"] for section in seed["sections"]
    ]
    assert row.sections[0]["props"]["heading"] == "Admin edited IELTS hero"
    assert row.sections[0]["props"]["exam_stage"]["exams"][0]["name"] == "IELTS"
    assert row.sections[0]["props"]["exam_stage"]["timer_label"] == "Reading · Passage 3"


@requires_infra
def test_ielts_legacy_contact_values_upgrade_without_overwriting_admin_edits(
    db_session: object,
) -> None:
    """Rows seeded before the IELTS parity correction receive the prototype's
    Chhatrapati Sambhajinagar contact details; custom admin values still win."""
    seed_path = Path(__file__).resolve().parents[1] / "seed" / "ielts_sections.json"
    seed = json.loads(seed_path.read_text(encoding="utf-8"))
    sections = json.loads(json.dumps(seed["sections"]))
    by_id = {section["id"]: section for section in sections}
    by_id["sec_contact"]["props"]["phone"] = "+91 80 4718 2260"
    by_id["sec_contact"]["props"]["address"] = (
        "Prestige Tech Park, Marathahalli, Bengaluru 560103, India"
    )
    by_id["sec_exam_table"]["props"].pop("anchor_id", None)
    by_id["sec_difference"]["props"]["side"].pop("wrong_label", None)
    for feature in by_id["sec_skills"]["props"]["features"]:
        feature.pop("tip_label", None)
    row = CmsPage(
        slug="ielts",
        title=seed["title"],
        status=CmsStatus.published,
        published_at=datetime.now(UTC),
        meta_description=seed["meta_description"],
        sections=sections,
    )
    db_session.add(row)  # type: ignore[attr-defined]
    db_session.commit()  # type: ignore[attr-defined]

    _ensure_page(db_session, "ielts")  # type: ignore[arg-type]
    db_session.refresh(row)  # type: ignore[attr-defined]
    assert row.sections is not None

    merged = {section["id"]: section for section in row.sections}
    contact = merged["sec_contact"]["props"]
    assert contact["phone"] == "+91 240 471 8226"
    assert contact["address"].startswith("8th Floor, 7 Hills")
    assert merged["sec_exam_table"]["props"]["anchor_id"] == "ielts"
    assert merged["sec_difference"]["props"]["side"]["wrong_label"] == "What you wrote"
    assert merged["sec_skills"]["props"]["features"][0]["tip_label"] == "Where it is won"


@requires_infra
def test_unknown_slug_returns_404() -> None:
    resp = client.get("/api/content/pages/no-such-page")
    assert resp.status_code == 404


# ── TEC-164: public blog detail + categories ─────────────────────────────


@pytest.fixture
def blog_rows() -> Generator[dict[str, str], None, None]:
    """Seed an author, categories and posts via SQL, clean up after."""
    if not _infra_up():
        yield {}
        return
    conn = _pg()
    ids = {
        "author": str(uuid.uuid4()),
        "cat_a": str(uuid.uuid4()),
        "cat_b": str(uuid.uuid4()),
    }
    conn.execute(
        "INSERT INTO cms_authors (id, name, slug) VALUES (%s, 'Pub Author', 'pub-author')",
        (ids["author"],),
    )
    for cid, name, slug in (
        (ids["cat_a"], "Visa Guide", "visa-guide"),
        (ids["cat_b"], "Band 9", "band-9"),
    ):
        conn.execute(
            "INSERT INTO cms_categories (id, name, slug) VALUES (%s, %s, %s)",
            (cid, name, slug),
        )
    now = datetime.now(UTC)
    posts = [
        # (slug, title, category_id, days_old, status)
        ("pub-a1", "A1", ids["cat_a"], 1, "published"),
        ("pub-a2", "A2", ids["cat_a"], 2, "published"),
        ("pub-a3", "A3", ids["cat_a"], 3, "published"),
        ("pub-a4", "A4", ids["cat_a"], 4, "published"),
        ("pub-b1", "B1", ids["cat_b"], 1, "published"),
        ("draft-a", "DA", ids["cat_a"], 0, "draft"),
    ]
    for slug, title, cat, days, st in posts:
        conn.execute(
            "INSERT INTO cms_posts (id, slug, title, body, tags, featured, status,"
            " published_at, author_id, category_id, author, category, created_at,"
            " updated_at) VALUES (%s,%s,%s,'<p>x</p>','{}',false,%s::cms_status,"
            " %s,%s,%s,'Pub Author',%s,%s,%s)",
            (
                str(uuid.uuid4()),
                slug,
                title,
                st,
                now - timedelta(days=days),
                ids["author"],
                cat,
                "Visa Guide" if cat == ids["cat_a"] else "Band 9",
                now,
                now,
            ),
        )
    yield ids
    conn = _pg()
    conn.execute(
        "DELETE FROM cms_posts WHERE slug IN"
        " ('pub-a1','pub-a2','pub-a3','pub-a4','pub-b1','draft-a')"
    )
    conn.execute("DELETE FROM cms_categories WHERE slug IN ('visa-guide','band-9')")
    conn.execute("DELETE FROM cms_authors WHERE slug = 'pub-author'")
    conn.close()


@requires_infra
def test_post_detail_has_entities_and_related(blog_rows: dict[str, str]) -> None:
    resp = client.get("/api/content/posts/pub-a2")
    assert resp.status_code == 200, resp.text
    body = resp.json()
    assert body["author_obj"]["slug"] == "pub-author"
    assert body["category_obj"]["slug"] == "visa-guide"
    related = body["related_posts"]
    assert len(related) == 3
    slugs = [r["slug"] for r in related]
    # 3 newest same-category published, excluding self and drafts.
    assert slugs == ["pub-a1", "pub-a3", "pub-a4"]
    assert all(r["status"] == "published" for r in related)


@requires_infra
def test_post_detail_related_falls_back_to_newest(
    blog_rows: dict[str, str],
) -> None:
    resp = client.get("/api/content/posts/pub-b1")
    assert resp.status_code == 200, resp.text
    related = resp.json()["related_posts"]
    assert len(related) == 3
    # Only one post in cat_b → filled with newest published overall.
    assert related[0]["slug"] == "pub-a1"


@requires_infra
def test_blog_categories_counts_published_only(
    blog_rows: dict[str, str],
) -> None:
    resp = client.get("/api/content/blog/categories")
    assert resp.status_code == 200, resp.text
    rows = {c["slug"]: c["post_count"] for c in resp.json()}
    assert rows["visa-guide"] == 4  # draft excluded
    assert rows["band-9"] == 1
    assert all(set(c) == {"name", "slug", "post_count"} for c in resp.json())


def test_all_seed_slugs_have_files() -> None:
    """The router's slug→seed map must point at files that exist."""
    seed_dir = Path(__file__).resolve().parents[1] / "seed"
    for slug, name in _PAGE_SEEDS.items():
        assert (seed_dir / name).exists(), f"missing seed {name} for {slug}"


# ── TEC-202: view beacon + view_count in public payloads ────────────────


@requires_infra
def test_post_view_beacon_increments_atomically(
    blog_rows: dict[str, str],
) -> None:
    resp = client.post("/api/content/posts/pub-a1/view")
    assert resp.status_code == 200, resp.text
    assert resp.json() == {"view_count": 1}
    resp = client.post("/api/content/posts/pub-a1/view")
    assert resp.status_code == 200, resp.text
    assert resp.json() == {"view_count": 2}
    conn = _pg()
    row = conn.execute(
        "SELECT view_count FROM cms_posts WHERE slug = 'pub-a1'"
    ).fetchone()
    conn.close()
    assert row == (2,)


@requires_infra
def test_post_view_beacon_404_on_draft_and_unknown(
    blog_rows: dict[str, str],
) -> None:
    resp = client.post("/api/content/posts/draft-a/view")
    assert resp.status_code == 404
    assert resp.json() == {"detail": "Post not found"}
    resp = client.post("/api/content/posts/no-such-post/view")
    assert resp.status_code == 404


@requires_infra
def test_view_count_in_public_payloads(blog_rows: dict[str, str]) -> None:
    client.post("/api/content/posts/pub-a1/view")
    detail = client.get("/api/content/posts/pub-a1").json()
    assert detail["view_count"] == 1
    assert all("view_count" in r for r in detail["related_posts"])
    page = client.get("/api/content/posts?category=Visa%20Guide").json()
    counts = {p["slug"]: p["view_count"] for p in page["items"]}
    assert counts["pub-a1"] == 1
    assert counts["pub-a2"] == 0
