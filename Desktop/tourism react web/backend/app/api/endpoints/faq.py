import math
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.models import FAQ, Admin
from app.schemas.schemas import FAQCreate, FAQUpdate, FAQResponse, MessageResponse
from app.utils.auth import get_current_admin

router = APIRouter(prefix="/faq", tags=["FAQ"])


@router.get("", response_model=list[FAQResponse])
def list_faqs(
    category: Optional[str] = None,
    is_active: Optional[bool] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
):
    query = db.query(FAQ)
    if category:
        query = query.filter(FAQ.category == category)
    if is_active is not None:
        query = query.filter(FAQ.is_active == is_active)
    query = query.order_by(FAQ.sort_order.asc(), FAQ.created_at.desc())
    items = query.offset((page - 1) * page_size).limit(page_size).all()
    return [FAQResponse.model_validate(item) for item in items]


@router.get("/{faq_id}", response_model=FAQResponse)
def get_faq(faq_id: int, db: Session = Depends(get_db)):
    item = db.query(FAQ).filter(FAQ.id == faq_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="FAQ not found")
    return FAQResponse.model_validate(item)


@router.post("", response_model=FAQResponse, status_code=status.HTTP_201_CREATED)
def create_faq(
    request: FAQCreate,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    item = FAQ(**request.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return FAQResponse.model_validate(item)


@router.put("/{faq_id}", response_model=FAQResponse)
def update_faq(
    faq_id: int,
    request: FAQUpdate,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    item = db.query(FAQ).filter(FAQ.id == faq_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="FAQ not found")
    update_data = request.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(item, key, value)
    db.commit()
    db.refresh(item)
    return FAQResponse.model_validate(item)


@router.delete("/{faq_id}", response_model=MessageResponse)
def delete_faq(
    faq_id: int,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    item = db.query(FAQ).filter(FAQ.id == faq_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="FAQ not found")
    db.delete(item)
    db.commit()
    return MessageResponse(message="FAQ deleted successfully")
