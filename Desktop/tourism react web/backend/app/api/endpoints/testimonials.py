import math
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.models import Testimonial, Admin
from app.schemas.schemas import TestimonialCreate, TestimonialUpdate, TestimonialResponse, MessageResponse
from app.utils.auth import get_current_admin

router = APIRouter(prefix="/testimonials", tags=["Testimonials"])


@router.get("", response_model=list[TestimonialResponse])
def list_testimonials(
    is_featured: Optional[bool] = None,
    is_active: Optional[bool] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    query = db.query(Testimonial)
    if is_featured is not None:
        query = query.filter(Testimonial.is_featured == is_featured)
    if is_active is not None:
        query = query.filter(Testimonial.is_active == is_active)
    query = query.order_by(Testimonial.created_at.desc())
    items = query.offset((page - 1) * page_size).limit(page_size).all()
    return [TestimonialResponse.model_validate(t) for t in items]


@router.get("/{testimonial_id}", response_model=TestimonialResponse)
def get_testimonial(testimonial_id: int, db: Session = Depends(get_db)):
    item = db.query(Testimonial).filter(Testimonial.id == testimonial_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Testimonial not found")
    return TestimonialResponse.model_validate(item)


@router.post("", response_model=TestimonialResponse, status_code=status.HTTP_201_CREATED)
def create_testimonial(
    request: TestimonialCreate,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    item = Testimonial(**request.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return TestimonialResponse.model_validate(item)


@router.put("/{testimonial_id}", response_model=TestimonialResponse)
def update_testimonial(
    testimonial_id: int,
    request: TestimonialUpdate,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    item = db.query(Testimonial).filter(Testimonial.id == testimonial_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Testimonial not found")
    update_data = request.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(item, key, value)
    db.commit()
    db.refresh(item)
    return TestimonialResponse.model_validate(item)


@router.delete("/{testimonial_id}", response_model=MessageResponse)
def delete_testimonial(
    testimonial_id: int,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    item = db.query(Testimonial).filter(Testimonial.id == testimonial_id).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Testimonial not found")
    db.delete(item)
    db.commit()
    return MessageResponse(message="Testimonial deleted successfully")
