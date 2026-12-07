import uuid
from typing import Optional

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status

from app.config import MEDIA_DIR
from app.dependencies import require_admin
from app.models import User

router = APIRouter(prefix="/api/uploads", tags=["Uploads"])

MAX_POSTER_BYTES = 5 * 1024 * 1024  # 5 MB
POSTER_SUBDIR = "job-posters"
# Served by the /api/media static mount in main.py, so it works behind the /api reverse proxy
POSTER_URL_PREFIX = f"/api/media/{POSTER_SUBDIR}"


def _detect_image_extension(header: bytes) -> Optional[str]:
    """Identify the image type from the file's first bytes (not its name or declared type)."""
    if header.startswith(b"\xff\xd8\xff"):
        return "jpg"
    if header.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if header.startswith((b"GIF87a", b"GIF89a")):
        return "gif"
    if len(header) >= 12 and header[:4] == b"RIFF" and header[8:12] == b"WEBP":
        return "webp"
    return None


@router.post("/job-poster/")
@router.post("/job-poster", include_in_schema=False)
async def upload_job_poster(
    file: UploadFile = File(...),
    _: User = Depends(require_admin),
):
    data = await file.read(MAX_POSTER_BYTES + 1)
    await file.close()

    if not data:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="The file is empty.")
    if len(data) > MAX_POSTER_BYTES:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Image is too large. The maximum size is 5 MB.",
        )

    ext = _detect_image_extension(data[:16])
    if ext is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Unsupported file. Please upload a JPEG, PNG, WebP, or GIF image.",
        )

    target_dir = MEDIA_DIR / POSTER_SUBDIR
    target_dir.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid.uuid4().hex}.{ext}"
    (target_dir / filename).write_bytes(data)

    return {"url": f"{POSTER_URL_PREFIX}/{filename}"}
