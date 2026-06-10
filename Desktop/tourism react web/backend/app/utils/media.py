import os
import uuid
from pathlib import Path

from fastapi import UploadFile, HTTPException, status
from PIL import Image

import re

from app.config import settings


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9-]", "", text.lower().replace(" ", "-"))

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg", ".ico", ".pdf"}
ALLOWED_MIMETYPES = {
    "image/jpeg", "image/png", "image/gif", "image/webp",
    "image/svg+xml", "image/x-icon", "application/pdf",
}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


def validate_file_type(filename: str, content_type: str) -> bool:
    ext = Path(filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        return False
    if content_type not in ALLOWED_MIMETYPES:
        return False
    return True


async def save_upload_file(file: UploadFile, subdir: str = "") -> dict:
    if not validate_file_type(file.filename or "", file.content_type or ""):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"File type not allowed: {file.filename}",
        )

    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File too large (max 10MB)",
        )

    upload_path = Path(settings.UPLOAD_DIR) / subdir
    os.makedirs(str(upload_path), exist_ok=True)

    ext = Path(file.filename or "file").suffix
    unique_name = f"{uuid.uuid4().hex}{ext}"
    file_path = upload_path / unique_name

    with open(str(file_path), "wb") as f:
        f.write(content)

    thumbnail_path = None
    if file.content_type and file.content_type.startswith("image/") and file.content_type != "image/svg+xml":
        try:
            thumbnail = generate_thumbnail(str(file_path))
            if thumbnail:
                thumb_name = f"thumb_{unique_name}"
                thumb_path = upload_path / thumb_name
                thumbnail.save(str(thumb_path))
                thumbnail_path = str(thumb_path).replace("\\", "/")
        except Exception:
            pass

    rel_path = f"uploads/{unique_name}"
    rel_thumb = f"uploads/thumb_{unique_name}" if thumbnail_path else None

    return {
        "filename": unique_name,
        "original_filename": file.filename or "file",
        "file_path": rel_path,
        "thumbnail_path": rel_thumb,
        "file_size": len(content),
        "mime_type": file.content_type or "application/octet-stream",
    }


def delete_upload_file(file_path: str) -> bool:
    try:
        path = Path(file_path)
        if not path.is_absolute():
            path = Path(settings.UPLOAD_DIR) / path
        if path.exists():
            path.unlink()

        thumb_path = path.parent / f"thumb_{path.name}"
        if thumb_path.exists():
            thumb_path.unlink()
        return True
    except Exception:
        return False


def generate_thumbnail(file_path: str, size: tuple = (400, 300)) -> Image.Image:
    img = Image.open(file_path)
    img.thumbnail(size, Image.LANCZOS)
    return img
