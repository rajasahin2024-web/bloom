"""CMS media service — optimized image uploads for the site builder.

Uploads arrive as PNG/JPEG/WebP data URLs, are decoded and normalized
server-side to WebP, then stored only in the configured bucket. Legacy
``uploads/cms/`` rows remain servable for backwards compatibility, but new
uploads never fall back to local disk.
"""

from __future__ import annotations

import base64
import logging
import re
import uuid
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageOps
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.cms import CmsMedia
from app.services import setup as setup_service
from app.services import storage as storage_service

logger = logging.getLogger(__name__)

_IMAGE_DATA_URL = re.compile(
    r"^data:image/(png|jpeg|webp);base64,(?P<data>.+)$", re.S
)
_IMAGE_INPUT_MAX_BYTES = 8 * 1024 * 1024
_WEBP_MAX_BYTES = 512 * 1024
_WEBP_MAX_DIMENSION = 1800

# MIME types the public serve endpoint will ever emit — a stored row whose
# mime_type is anything else is served as application/octet-stream (and the
# response always carries X-Content-Type-Options: nosniff).
ALLOWED_MIME_TYPES = frozenset({"image/png", "image/jpeg", "image/webp"})

# Server-generated storage keys are always ``<prefix>/<uuid-hex>.<img-ext>``
# — the local ``cms/`` dir or the configured R2 media prefix.
_SERVABLE_KEY_RE = re.compile(r"^[0-9a-f]{32}\.(png|jpe?g|webp)$")

_UPLOAD_SUBDIR = "cms"


def save_cms_media(
    data_url: str,
    filename: str,
    mime_type: str | None,
    user_id: uuid.UUID,
    db: Session,
) -> CmsMedia:
    """Validate, persist and record a CMS media upload.

    Raises ``ValueError`` when the data URL is malformed or the payload
    exceeds the size cap; the router turns that into a 422.
    """
    match = _IMAGE_DATA_URL.match(data_url.strip())
    if not match:
        raise ValueError("image must be a PNG, JPEG or WebP data URL")
    raw = base64.b64decode(match.group("data"), validate=True)
    if len(raw) > _IMAGE_INPUT_MAX_BYTES:
        raise ValueError("source image must be 8MB or smaller")

    try:
        webp = _convert_to_webp(raw)
    except ValueError:
        raise
    except Exception as exc:
        raise ValueError("image could not be decoded") from exc

    stem = uuid.uuid4().hex
    # Every CMS upload is normalised server-side to optimized WebP. The input
    # may be PNG/JPEG/WebP; the stored object and servable MIME are always WebP.
    detected_mime = "image/webp"

    storage_key, url = _store_bytes(db, stem, "webp", webp, detected_mime)

    row = CmsMedia(
        storage_key=storage_key,
        url=url,
        filename=filename,
        mime_type=detected_mime,
        size_bytes=len(webp),
        uploaded_by_id=user_id,
    )
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


def _convert_to_webp(raw: bytes) -> bytes:
    """Decode a source image and return an optimized WebP under the media cap.

    EXIF orientation is applied, very large bitmaps are resized to a web-sized
    bounding box, and quality/dimensions are stepped down until the encoded
    bytes fit the CMS media budget. Failure is explicit — there is no silent
    uncompressed passthrough.
    """
    with Image.open(BytesIO(raw)) as source:
        image = ImageOps.exif_transpose(source)
        if image.mode not in ("RGB", "RGBA"):
            has_alpha = "A" in image.getbands() or "transparency" in image.info
            image = image.convert("RGBA" if has_alpha else "RGB")
        else:
            image = image.copy()

    resample = getattr(Image, "Resampling", Image).LANCZOS
    image.thumbnail((_WEBP_MAX_DIMENSION, _WEBP_MAX_DIMENSION), resample)
    scales = (1.0, 0.85, 0.7, 0.55, 0.4)
    qualities = (84, 78, 70, 62, 52)
    best: bytes | None = None
    for scale in scales:
        working = image
        if scale != 1.0:
            size = (
                max(1, round(image.width * scale)),
                max(1, round(image.height * scale)),
            )
            working = image.resize(size, resample)
        for quality in qualities:
            out = BytesIO()
            working.save(out, format="WEBP", quality=quality, method=6)
            encoded = out.getvalue()
            if best is None or len(encoded) < len(best):
                best = encoded
            if len(encoded) <= _WEBP_MAX_BYTES:
                return encoded
    raise ValueError("image could not be optimized to 512KB or smaller")


def _store_bytes(
    db: Session, stem: str, ext: str, raw: bytes, mime: str
) -> tuple[str, str]:
    """Persist bytes to the configured bucket; return (key, url).

    Bucket storage is mandatory for CMS media. There is deliberately no local
    disk fallback: when R2 is disabled, unconfigured or unreachable, the upload
    fails loudly so the admin can fix the storage settings instead of silently
    splitting media across two backends.
    """
    cfg = storage_service.resolve_config(db)
    if not cfg.active:
        raise storage_service.StorageError(
            "bucket storage is not configured — enable R2 storage before uploading images",
            503,
        )
    key = f"{cfg.prefix_media}{stem}.{ext}"
    storage_service.put_object(
        storage_service.get_client(cfg), cfg.bucket, key, raw, mime
    )
    return key, f"/api/media/serve/{key}"


def _resolve_upload(storage_key: str) -> Path | None:
    """Resolve a storage key under UPLOADS_DIR — ``None`` when the resolved
    path escapes the uploads root (absolute path, ``..`` segments, …)."""
    root = setup_service.UPLOADS_DIR.resolve()
    path = (root / storage_key).resolve()
    if not path.is_relative_to(root):
        return None
    return path


def delete_cms_media(media_id: uuid.UUID, db: Session) -> None:
    """Delete a media row and the file it points at on disk."""
    row = db.get(CmsMedia, media_id)
    if row is None:
        return
    path = _resolve_upload(row.storage_key)
    if path is not None and path.is_file():
        try:
            path.unlink()
        except OSError:
            pass
    db.delete(row)
    db.commit()


def media_file(storage_key: str) -> Path | None:
    """Resolve a stored media file path, if it still exists on disk and
    stays inside the uploads directory."""
    path = _resolve_upload(storage_key)
    return path if path is not None and path.is_file() else None


def is_servable_key(storage_key: str, media_prefix: str) -> bool:
    """True only for server-generated keys — ``<public-prefix>/<uuid>.<img>``
    under the local ``cms/`` dir or the configured R2 media prefix. Rows
    pointing anywhere else (absolute paths, traversal, internal ``files/``
    prefixes, arbitrary shapes) are not servable."""
    for prefix in ("cms/", media_prefix):
        if storage_key.startswith(prefix) and _SERVABLE_KEY_RE.match(
            storage_key[len(prefix) :]
        ):
            return True
    return False


def storage_key_from_url(url: str) -> str | None:
    """Recover the relative storage key from a served ``/uploads/...`` URL."""
    prefix = "/uploads/"
    if url.startswith(prefix):
        return url[len(prefix) :]
    return None


def find_by_storage_key(storage_key: str, db: Session) -> CmsMedia | None:
    return db.scalar(select(CmsMedia).where(CmsMedia.storage_key == storage_key))
