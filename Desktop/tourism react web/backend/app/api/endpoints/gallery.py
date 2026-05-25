import math
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.models import Gallery, Admin
from app.schemas.schemas import GalleryCreate, GalleryUpdate, GalleryResponse, MessageResponse
from app.utils.auth import get_current_admin

router = APIRouter(prefix="/gallery", tags=["Gallery"])


@router.get("", response_model=list[GalleryResponse])
def list_gallery(
    category: Optional[str] = None,
    is_featured: Optional[bool] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
):
    query = db.query(Gallery)
    if category:
        query = query.filter(Gallery.category == category)
    if is_featured is not None:
        query = query.filter(Gallery.is_featured == is_featured)
    query = query.order_by(Gallery.sort_order.asc(), Gallery.created_at.desc())
    items = query.offset((page - 1) * page_size).limit(page_size).all()
    return [GalleryResponse.model_validate(item) for item in items]


@router.get("/{gallery_id}", response_model=GalleryResponse)
def get_gallery_item(gallery_id: int, db: Session = Depends(get_db)):
    item = db.query(Gallery).filter(Gallery.id == gallery_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Gallery item not found")
    return GalleryResponse.model_validate(item)


@router.post("", response_model=GalleryResponse, status_code=status.HTTP_201_CREATED)
def create_gallery_item(
    request: GalleryCreate,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    item = Gallery(**request.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return GalleryResponse.model_validate(item)


@router.put("/{gallery_id}", response_model=GalleryResponse)
def update_gallery_item(
    gallery_id: int,
    request: GalleryUpdate,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    item = db.query(Gallery).filter(Gallery.id == gallery_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Gallery item not found")
    update_data = request.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(item, key, value)
    db.commit()
    db.refresh(item)
    return GalleryResponse.model_validate(item)


@router.delete("/{gallery_id}", response_model=MessageResponse)
def delete_gallery_item(
    gallery_id: int,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    item = db.query(Gallery).filter(Gallery.id == gallery_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Gallery item not found")
    db.delete(item)
    db.commit()
    return MessageResponse(message="Gallery item deleted successfully")
