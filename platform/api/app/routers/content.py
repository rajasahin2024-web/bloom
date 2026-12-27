"""Public content router — read-only published CMS content for the website.

No auth. Only `status=published` rows are exposed; draft content is invisible.
"""

from __future__ import annotations

import copy
import json
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select, update
from sqlalchemy.orm import Session, selectinload

from app.core.database import get_db
from app.models.cms import CmsAuthor, CmsCategory, CmsPage, CmsPost
from app.models.enums import CmsStatus
from app.schemas.cms import (
    BlogCategoryOut,
    CmsPageOut,
    CmsPostDetailOut,
    CmsPostOut,
    CmsPostViewOut,
)
from app.schemas.common import Page, Pagination
from app.services import section_schemas

router = APIRouter(prefix="/api/content", tags=["content"])

_SEED_DIR = Path(__file__).resolve().parents[1] / "seed"
_SEED_CHROME = _SEED_DIR / "site_chrome.json"

# Slug → bundled seed file for the public site pages. Pages not in this map
# are served from the DB only (no auto-seed).
_PAGE_SEEDS = {
    "home": "home_sections.json",
    "ielts": "ielts_sections.json",
    "platform": "platform_sections.json",
    "courses": "courses_sections.json",
    "results": "results_sections.json",
    "abroad": "abroad_sections.json",
    "medical": "medical_sections.json",
    "blog": "blog_sections.json",
    "about": "about_sections.json",
    "careers": "careers_sections.json",
    "contact": "contact_sections.json",
    "login": "login_sections.json",
    "packages": "packages_sections.json",
    "privacy": "privacy_sections.json",
    "terms": "terms_sections.json",
    "404": "404_sections.json",
    # Shared banner/navigation/footer are CMS content too, stored once on a
    # hidden page rather than duplicated into every page row.
    "site-chrome": "site_chrome_sections.json",
}

_RETIRED_SEED_SECTIONS = {
    "home": {"sec_destinations"},
}


def _merge_missing_seed_values(existing: Any, seeded: Any) -> bool:
    """Fill newly introduced seed keys without overwriting admin edits.

    Objects merge recursively. Equal-length object lists merge item-by-item,
    but items are never appended or replaced: removing/reordering content is an
    editorial decision the seeder must not undo.
    """
    if not isinstance(existing, dict) or not isinstance(seeded, dict):
        return False
    changed = False
    for key, seed_value in seeded.items():
        if key not in existing:
            existing[key] = seed_value
            changed = True
            continue
        existing_value = existing[key]
        if isinstance(existing_value, dict) and isinstance(seed_value, dict):
            changed = _merge_missing_seed_values(existing_value, seed_value) or changed
        elif (
            isinstance(existing_value, list)
            and isinstance(seed_value, list)
            and len(existing_value) == len(seed_value)
        ):
            for existing_item, seed_item in zip(existing_value, seed_value, strict=True):
                if isinstance(existing_item, dict) and isinstance(seed_item, dict):
                    changed = _merge_missing_seed_values(existing_item, seed_item) or changed
    return changed


_LEGACY_PRICING_FEATURES = {
    "Core": [
        "All School notes, audio and lectures",
        "Vocabulary and grammar trainers",
        "Two mock exams a month",
        "Group classes, three a week",
    ],
    "Plus": [
        "Everything in Core",
        "Unlimited writing evaluation",
        "Unlimited speaking evaluation",
        "Weekly mock exams",
        "One 1-on-1 session a month",
        "Personal error bank",
    ],
    "Premium": [
        "Everything in Plus",
        "Four 1-on-1 sessions a month",
        "Priority marking within 12 hours",
        "Examiner-led mock interviews",
        "Monthly study plan review",
        "Test entry and document support",
    ],
}
_LEGACY_PRICING_PRICES = {"Core": "£190", "Plus": "£340", "Premium": "£520"}
_LEGACY_FOUNDED_BODY = (
    "Bloom began as three separate teaching practices — one in Muscat, one in Milan "
    "and one in Shanghai — run by examiners who kept meeting the same problem: "
    "students who understood English but could not show it under exam conditions. "
    "In 2025 the three merged and moved their operations to Bengaluru, India, "
    "where the academy is now headquartered."
)

# Exact pre-parity footer seed shape. Tuples are (label, href); the migration
# replaces a column only when every existing item still matches this generated
# seed, so admin reordering or customisation suppresses the upgrade.
_LEGACY_FOOTER_LINKS = {
    "Courses": (
        ("IELTS Academic", "/courses"),
        ("IELTS General Training", "/courses"),
        ("TOEFL iBT", "/courses"),
        ("PTE Academic", "/courses"),
        ("OET · Medical English", "/medical"),
        ("General English", "/courses"),
    ),
    "Academy": (
        ("About Bloom", "/about"),
        ("How we teach", "/ielts#how"),
        ("Academic staff", "/about#staff"),
        ("Results", "/results"),
        ("Our reach", "/about#reach"),
        ("Blog", "/blog"),
    ),
    "Platform": (
        ("Free placement test", "/login?mode=signup"),
        ("The School", "/platform"),
        ("Writing Lab", "/platform"),
        ("Study abroad", "/abroad"),
        ("Student sign in", "/login"),
        ("Site admin", "/admin"),
    ),
}


def _merge_legacy_prototype_content(
    section_id: Any, props: dict[str, Any], seed_props: dict[str, Any]
) -> bool:
    """Correct exact stale seeded copy superseded by the supplied prototype.

    This is deliberately exact-match only: admin-customised values are left
    alone, while values byte-identical to the legacy seed are upgraded once.
    """
    changed = False

    # Contact corrections were added after the first content migration had
    # already stamped the broad marker below on production rows. Keep them
    # independent of that marker; exact matching still protects admin edits.
    if section_id == "sec_contact":
        if props.get("phone") == "+91 80 4718 2260" and seed_props.get("phone"):
            props["phone"] = seed_props["phone"]
            changed = True
        legacy_address = "Prestige Tech Park, Marathahalli, Bengaluru 560103, India"
        if props.get("address") == legacy_address and seed_props.get("address"):
            props["address"] = seed_props["address"]
            changed = True

    marker = "_seed_prototype_content_migrated"
    if props.get(marker):
        return changed
    props[marker] = True
    changed = True

    if section_id == "sec_founded":
        if props.get("body") == _LEGACY_FOUNDED_BODY and seed_props.get("body"):
            props["body"] = seed_props["body"]
        cards = props.get("cards")
        seed_cards = seed_props.get("cards")
        if (
            isinstance(cards, list)
            and isinstance(seed_cards, list)
            and cards
            and seed_cards
            and isinstance(cards[0], dict)
            and isinstance(seed_cards[0], dict)
            and cards[0].get("title") == "Bengaluru, India"
        ):
            cards[0]["title"] = seed_cards[0].get("title", cards[0]["title"])

    if section_id == "sec_life":
        gallery = props.get("gallery")
        if isinstance(gallery, list):
            for index, item in enumerate(gallery):
                if not isinstance(item, dict):
                    continue
                if item.get("caption") == "Results day — Bengaluru · July 2026":
                    seed_gallery = seed_props.get("gallery")
                    replacement = (
                        seed_gallery[index].get("caption")
                        if isinstance(seed_gallery, list)
                        and len(seed_gallery) > index
                        and isinstance(seed_gallery[index], dict)
                        else None
                    )
                    if replacement:
                        item["caption"] = replacement

    if section_id == "sec_faculty":
        staff = props.get("staff")
        seed_staff = seed_props.get("staff")
        seed_elena = next(
            (
                item
                for item in seed_staff
                if isinstance(item, dict) and item.get("slot") == "staff-em"
            ),
            None,
        ) if isinstance(seed_staff, list) else None
        if isinstance(staff, list) and isinstance(seed_elena, dict):
            for item in staff:
                if (
                    isinstance(item, dict)
                    and item.get("slot") == "staff-em"
                    and item.get("photo_url") == ""
                    and seed_elena.get("photo_url")
                ):
                    item["photo_url"] = seed_elena["photo_url"]

    if section_id == "sec_pricing":
        tiers = props.get("tiers")
        seed_tiers = seed_props.get("tiers")
        if isinstance(tiers, list) and isinstance(seed_tiers, list):
            for item, seed_item in zip(tiers, seed_tiers, strict=False):
                if not isinstance(item, dict) or not isinstance(seed_item, dict):
                    continue
                name = item.get("name")
                if not isinstance(name, str):
                    continue
                if item.get("price") == _LEGACY_PRICING_PRICES.get(name):
                    item["price"] = seed_item.get("price", item["price"])
                if item.get("period") == "month":
                    item["period"] = seed_item.get("period", item["period"])
                if item.get("features") == _LEGACY_PRICING_FEATURES.get(name):
                    item["features"] = copy.deepcopy(seed_item.get("features", item["features"]))
    return changed


def _footer_link_pairs(links: Any) -> tuple[tuple[Any, Any], ...]:
    if not isinstance(links, list):
        return ()
    return tuple(
        (link.get("label"), link.get("href"))
        for link in links
        if isinstance(link, dict)
    )


def _merge_static_parity_footer_links(
    props: dict[str, Any], seed_props: dict[str, Any]
) -> bool:
    """Upgrade only byte-identical generated footer columns to prototype parity.

    The production footer predates the full prototype link structure. Exact-match
    replacement keeps admin-edited columns authoritative while restoring the
    missing prototype destinations on untouched rows.
    """
    if props.get("_seed_footer_prototype_parity_migrated"):
        return False
    props["_seed_footer_prototype_parity_migrated"] = True
    columns = props.get("columns")
    seed_columns = seed_props.get("columns")
    if not isinstance(columns, list) or not isinstance(seed_columns, list):
        return True
    seed_by_heading = {
        column["heading"]: column
        for column in seed_columns
        if isinstance(column, dict) and isinstance(column.get("heading"), str)
    }
    for column in columns:
        if not isinstance(column, dict):
            continue
        heading = column.get("heading")
        if not isinstance(heading, str):
            continue
        seed_column = seed_by_heading.get(heading)
        if not isinstance(seed_column, dict):
            continue
        if _footer_link_pairs(column.get("links")) == _LEGACY_FOOTER_LINKS.get(heading):
            column["links"] = copy.deepcopy(seed_column.get("links") or [])
    return True


def _insert_missing_nav_seed_link(
    links: list[Any], seed_links: list[Any], href: str
) -> bool:
    if any(isinstance(link, dict) and link.get("href") == href for link in links):
        return False
    seed_index = next(
        (
            index
            for index, link in enumerate(seed_links)
            if isinstance(link, dict) and link.get("href") == href
        ),
        None,
    )
    if seed_index is None:
        return False
    insert_at = len(links)
    for later in seed_links[seed_index + 1 :]:
        if not isinstance(later, dict):
            continue
        found = next(
            (
                index
                for index, link in enumerate(links)
                if isinstance(link, dict) and link.get("href") == later.get("href")
            ),
            None,
        )
        if found is not None:
            insert_at = found
            break
    links.insert(insert_at, dict(seed_links[seed_index]))
    return True


def _merge_static_parity_nav_links(
    props: dict[str, Any], seed_props: dict[str, Any]
) -> bool:
    if props.get("_seed_nav_static_parity_migrated"):
        return False
    props["_seed_nav_static_parity_migrated"] = True
    changed = True
    for key, href in (("links", "/contact"), ("mobile_links", "/careers")):
        links = props.get(key)
        seed_links = seed_props.get(key)
        if not isinstance(links, list) or not isinstance(seed_links, list):
            continue
        changed = _insert_missing_nav_seed_link(links, seed_links, href) or changed
    return changed


def _merge_section_with_seed(
    existing: dict[str, Any], seeded: dict[str, Any]
) -> tuple[dict[str, Any], bool]:
    updated = copy.deepcopy(existing)
    changed = False
    if updated.get("type") != seeded.get("type"):
        updated["type"] = seeded.get("type")
        updated["label"] = seeded.get("label", updated.get("label"))
        changed = True
    props = dict(updated.get("props") or {})
    seed_props = seeded.get("props") or {}
    section_id = updated.get("id")
    if _merge_legacy_prototype_content(section_id, props, seed_props):
        changed = True
    if section_id == "sec_universities" and not props.get("_seed_prototype_animation_migrated"):
        props["_seed_prototype_animation_migrated"] = True
        changed = True
        animation = updated.get("animation")
        if isinstance(animation, dict) and animation.get("type") == "marquee-ltr":
            updated["animation"] = copy.deepcopy(seeded.get("animation"))
    if _merge_missing_seed_values(props, seed_props):
        changed = True
    if updated.get("type") == "nav" and _merge_static_parity_nav_links(props, seed_props):
        changed = True
    if updated.get("type") == "footer" and _merge_static_parity_footer_links(props, seed_props):
        changed = True
    updated["props"] = props
    return updated, changed


def _insert_missing_seed_sections(
    merged: list[dict[str, Any]], seed_sections: list[dict[str, Any]]
) -> bool:
    changed = False
    for seed_index, seeded in enumerate(seed_sections):
        if not isinstance(seeded, dict):
            continue
        seed_id = seeded.get("id")
        if not seed_id:
            continue
        if any(isinstance(item, dict) and item.get("id") == seed_id for item in merged):
            continue
        insert_at = len(merged)
        for later in seed_sections[seed_index + 1 :]:
            if not isinstance(later, dict):
                continue
            later_id = later.get("id")
            found = next(
                (
                    index
                    for index, item in enumerate(merged)
                    if isinstance(item, dict) and item.get("id") == later_id
                ),
                None,
            )
            if found is not None:
                insert_at = found
                break
        merged.insert(insert_at, json.loads(json.dumps(seeded)))
        changed = True
    return changed


def _ensure_page(db: Session, slug: str) -> CmsPage | None:
    """Seed a site page from its bundled prototype export — idempotent.

    Runs when the row is absent or still carries old html-string sections
    (no ``props`` key); admins edit the persisted row afterwards. For typed
    rows, newly introduced seed keys are merged in without overwriting any
    existing admin value.
    """
    seed_name = _PAGE_SEEDS.get(slug)
    if seed_name is None:
        return db.scalar(select(CmsPage).where(CmsPage.slug == slug))
    row = db.scalar(select(CmsPage).where(CmsPage.slug == slug))
    try:
        seed = json.loads((_SEED_DIR / seed_name).read_text(encoding="utf-8"))
    except OSError:
        return row
    if row is not None and row.sections and section_schemas.is_typed_section(
        row.sections[0]
    ):
        # Typed rows are authoritative, but newly introduced interactive-section
        # content must still reach databases seeded before those sections
        # became editable. Fill missing seed data only; every admin-edited value wins.
        seed_sections = [
            item for item in seed.get("sections", []) if isinstance(item, dict)
        ]
        seed_by_id = {item.get("id"): item for item in seed_sections}
        changed = False
        merged_sections: list[dict[str, Any]] = []
        for existing in row.sections:
            if not isinstance(existing, dict):
                continue
            seeded = seed_by_id.get(existing.get("id"))
            if seeded and (slug == "home" or seeded.get("type") == existing.get("type")):
                updated, section_changed = _merge_section_with_seed(existing, seeded)
                changed = section_changed or changed
            else:
                updated = dict(existing)
            merged_sections.append(updated)
        seed_ids = {item.get("id") for item in seed_sections}
        has_seed_sections = any(
            isinstance(item, dict) and item.get("id") in seed_ids for item in merged_sections
        )
        should_insert_missing = slug == "home" or (slug == "ielts" and has_seed_sections)
        if should_insert_missing and _insert_missing_seed_sections(merged_sections, seed_sections):
            changed = True
        retired_ids = _RETIRED_SEED_SECTIONS.get(slug, set())
        if retired_ids:
            for index, existing in enumerate(merged_sections):
                if existing.get("id") not in retired_ids:
                    continue
                props = dict(existing.get("props") or {})
                if props.get("_seed_retired"):
                    continue
                props["_seed_retired"] = True
                updated = dict(existing)
                updated["props"] = props
                updated["deleted_at"] = datetime.now(UTC).isoformat()
                merged_sections[index] = updated
                changed = True
        if changed:
            row.sections = merged_sections
            db.commit()
            db.refresh(row)
        return row
    if row is None:
        row = CmsPage(
            slug=slug,
            title=seed["title"],
            status=CmsStatus.published,
            published_at=datetime.now(UTC),
        )
        db.add(row)
    row.meta_description = seed.get("meta_description")
    row.sections = seed["sections"]
    db.commit()
    db.refresh(row)
    return row



def _published_page(db: Session, slug: str) -> CmsPage | None:
    """Return a published page, reusing the row loaded by seed maintenance."""
    row = _ensure_page(db, slug) if slug in _PAGE_SEEDS else None
    if row is not None and row.status == CmsStatus.published:
        return row
    return db.scalar(
        select(CmsPage).where(CmsPage.slug == slug, CmsPage.status == CmsStatus.published)
    )


@router.get("/pages/{slug}", response_model=CmsPageOut)
def get_page_by_slug(slug: str, db: Session = Depends(get_db)) -> CmsPageOut:
    page = _published_page(db, slug)
    if page is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Page not found")
    return CmsPageOut.model_validate(page)


def _read_site_chrome_seed() -> dict[str, Any]:
    try:
        data: dict[str, Any] = json.loads(_SEED_CHROME.read_text(encoding="utf-8"))
        return data
    except OSError as exc:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Site chrome seed missing",
        ) from exc


def _chrome_from_sections(
    sections: list[dict[str, Any]] | None, fallback: dict[str, Any]
) -> dict[str, Any]:
    """Project the hidden chrome page's typed sections into the public shape.

    Database values are authoritative; the bundled seed only fills a missing
    or malformed section so first paint can never lose the shell.
    """
    chrome: dict[str, Any] = json.loads(json.dumps(fallback))
    for section in sections or []:
        if not isinstance(section, dict):
            continue
        props = section.get("props")
        if not isinstance(props, dict):
            continue
        stype = section.get("type")
        if stype == "nav":
            chrome["nav"] = {**chrome.get("nav", {}), **props}
        elif stype == "footer":
            chrome["footer"] = {**chrome.get("footer", {}), **props}
        elif stype == "announcement_bar":
            chrome["banner"] = {
                **chrome.get("banner", {}),
                **props,
                "on": bool(section.get("enabled")),
            }
    return chrome


def _get_site_chrome(db: Session) -> tuple[dict[str, Any], CmsPage | None]:
    fallback = _read_site_chrome_seed()
    row = _ensure_page(db, "site-chrome")
    if row is not None and row.status == CmsStatus.published:
        return _chrome_from_sections(row.sections, fallback), row
    return fallback, None


@router.get("/site-chrome")
def get_site_chrome(db: Session = Depends(get_db)) -> dict[str, Any]:
    """Shared editable site chrome (banner, navbar and footer).

    The content lives once in the hidden ``site-chrome`` CMS page, so admins
    can edit every shell element from the home page without duplicating the
    data into every page row. The bundled seed is only an initial/degraded
    fallback.
    """
    chrome, _row = _get_site_chrome(db)
    return chrome


@router.get("/page-bundle/{slug}")
def get_page_bundle(slug: str, db: Session = Depends(get_db)) -> dict[str, Any]:
    """Published page plus shared chrome in one response.

    The public home page is animation-heavy; booting it with this aggregate
    avoids parallel content/chrome requests and keeps first paint dependent
    on a single asynchronous API operation. The payload remains the same two
    documents — no denormalised tables or duplicated CMS storage.
    """
    page = _published_page(db, slug)
    if page is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Page not found")
    chrome, chrome_page = _get_site_chrome(db)
    return {
        "page": CmsPageOut.model_validate(page).model_dump(mode="json"),
        "chrome": chrome,
        "chrome_page": (
            CmsPageOut.model_validate(chrome_page).model_dump(mode="json")
            if chrome_page is not None
            else None
        ),
    }


_POST_LOAD = (
    selectinload(CmsPost.author_obj).selectinload(CmsAuthor.avatar),
    selectinload(CmsPost.category_obj),
    selectinload(CmsPost.hero_media),
)


@router.get("/posts", response_model=Page[CmsPostOut])
def list_published_posts(
    pagination: Pagination = Depends(),
    category: str | None = Query(default=None),
    featured: bool | None = Query(default=None),
    db: Session = Depends(get_db),
) -> Page[CmsPostOut]:
    query = (
        select(CmsPost)
        .options(*_POST_LOAD)
        .where(CmsPost.status == CmsStatus.published)
    )
    if category is not None:
        query = query.where(CmsPost.category == category)
    if featured is not None:
        query = query.where(CmsPost.featured == featured)
    total = db.scalar(select(func.count()).select_from(query.subquery())) or 0
    items = db.scalars(
        query.order_by(CmsPost.published_at.desc().nullslast())
        .offset(pagination.offset)
        .limit(pagination.page_size)
    ).all()
    return Page(
        items=[CmsPostOut.model_validate(r) for r in items],
        total=total,
        page=pagination.page,
        page_size=pagination.page_size,
    )


def _related_posts(db: Session, post: CmsPost, limit: int = 3) -> list[CmsPost]:
    """Newest published posts in the same category, back-filled with the
    newest published overall so the rail always returns up to ``limit``.

    FK match is preferred; legacy rows without category_id fall back to the
    denormalized ``category`` text.
    """
    base = (
        select(CmsPost)
        .options(*_POST_LOAD)
        .where(CmsPost.status == CmsStatus.published, CmsPost.id != post.id)
    )
    related: list[CmsPost] = []
    if post.category_id is not None:
        related = list(
            db.scalars(
                base.where(CmsPost.category_id == post.category_id)
                .order_by(CmsPost.published_at.desc().nullslast())
                .limit(limit)
            ).all()
        )
    elif post.category:
        related = list(
            db.scalars(
                base.where(CmsPost.category == post.category)
                .order_by(CmsPost.published_at.desc().nullslast())
                .limit(limit)
            ).all()
        )
    if len(related) < limit:
        exclude = {r.id for r in related} | {post.id}
        related += list(
            db.scalars(
                base.where(CmsPost.id.notin_(exclude))
                .order_by(CmsPost.published_at.desc().nullslast())
                .limit(limit - len(related))
            ).all()
        )
    return related


@router.get("/posts/{slug}", response_model=CmsPostDetailOut)
def get_post_by_slug(slug: str, db: Session = Depends(get_db)) -> CmsPostDetailOut:
    post = db.scalar(
        select(CmsPost)
        .options(*_POST_LOAD)
        .where(CmsPost.slug == slug, CmsPost.status == CmsStatus.published)
    )
    if post is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found")
    out = CmsPostDetailOut.model_validate(post)
    out.related_posts = [
        CmsPostOut.model_validate(r) for r in _related_posts(db, post)
    ]
    return out


@router.post("/posts/{slug}/view", response_model=CmsPostViewOut)
def record_post_view(slug: str, db: Session = Depends(get_db)) -> CmsPostViewOut:
    """Public view beacon — one atomic increment per call on a published post.

    A single UPDATE…RETURNING keeps the counter correct under concurrency;
    no rate limiting (inflation tradeoff documented in TEC-200).
    """
    new_count = db.scalar(
        update(CmsPost)
        .where(CmsPost.slug == slug, CmsPost.status == CmsStatus.published)
        .values(view_count=CmsPost.view_count + 1)
        .returning(CmsPost.view_count)
    )
    if new_count is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found")
    db.commit()
    return CmsPostViewOut(view_count=new_count)


@router.get("/blog/categories", response_model=list[BlogCategoryOut])
def list_blog_categories(db: Session = Depends(get_db)) -> list[BlogCategoryOut]:
    """Categories that have ≥1 published post — the public filter rail.

    Legacy posts carrying only the denormalized ``category`` text (no FK)
    are excluded by design — the slug must come from the entity.
    """
    rows = db.execute(
        select(CmsCategory.name, CmsCategory.slug, func.count(CmsPost.id))
        .join(CmsPost, CmsPost.category_id == CmsCategory.id)
        .where(CmsPost.status == CmsStatus.published)
        .group_by(CmsCategory.id, CmsCategory.name, CmsCategory.slug)
        .order_by(CmsCategory.name)
    ).all()
    return [
        BlogCategoryOut(name=name, slug=slug, post_count=count)
        for name, slug, count in rows
    ]
