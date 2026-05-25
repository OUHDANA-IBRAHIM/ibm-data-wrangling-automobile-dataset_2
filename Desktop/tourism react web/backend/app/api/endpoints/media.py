import math

from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.models import MediaFile, Admin
from app.schemas.schemas import MediaFileResponse, MessageResponse
from app.utils.auth import get_current_admin
from app.utils.media import save_upload_file, delete_upload_file

router = APIRouter(prefix="/media", tags=["Media"])


@router.post("/upload", response_model=MediaFileResponse, status_code=status.HTTP_201_CREATED)
async def upload_file(
    file: UploadFile = File(...),
    alt_text: str = None,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    file_data = await save_upload_file(file)
    media = MediaFile(
        filename=file_data["filename"],
        original_filename=file_data["original_filename"],
        file_path=file_data["file_path"],
        thumbnail_path=file_data.get("thumbnail_path"),
        file_size=file_data["file_size"],
        mime_type=file_data["mime_type"],
        alt_text=alt_text,
    )
    db.add(media)
    db.commit()
    db.refresh(media)
    return MediaFileResponse.model_validate(media)


@router.get("", response_model=list[MediaFileResponse])
def list_media(
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    query = db.query(MediaFile).order_by(MediaFile.created_at.desc())
    items = query.offset((page - 1) * page_size).limit(page_size).all()
    return [MediaFileResponse.model_validate(m) for m in items]


@router.get("/{media_id}", response_model=MediaFileResponse)
def get_media(
    media_id: int,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    media = db.query(MediaFile).filter(MediaFile.id == media_id).first()
    if not media:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Media not found")
    return MediaFileResponse.model_validate(media)


@router.delete("/{media_id}", response_model=MessageResponse)
def delete_media(
    media_id: int,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    media = db.query(MediaFile).filter(MediaFile.id == media_id).first()
    if not media:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Media not found")
    delete_upload_file(media.file_path)
    db.delete(media)
    db.commit()
    return MessageResponse(message="Media deleted successfully")
