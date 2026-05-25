import math
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.models import Review, Admin
from app.schemas.schemas import ReviewCreate, ReviewUpdate, ReviewResponse, MessageResponse
from app.utils.auth import get_current_admin

router = APIRouter(prefix="/reviews", tags=["Reviews"])


@router.get("", response_model=list[ReviewResponse])
def list_reviews(
    package_id: Optional[int] = None,
    is_approved: Optional[bool] = None,
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    query = db.query(Review)
    if package_id is not None:
        query = query.filter(Review.package_id == package_id)
    if is_approved is not None:
        query = query.filter(Review.is_approved == is_approved)
    query = query.order_by(Review.created_at.desc())
    items = query.offset((page - 1) * page_size).limit(page_size).all()
    return [ReviewResponse.model_validate(r) for r in items]


@router.get("/{review_id}", response_model=ReviewResponse)
def get_review(review_id: int, db: Session = Depends(get_db)):
    review = db.query(Review).filter(Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Review not found")
    return ReviewResponse.model_validate(review)


@router.post("", response_model=ReviewResponse, status_code=status.HTTP_201_CREATED)
def create_review(request: ReviewCreate, db: Session = Depends(get_db)):
    review = Review(**request.model_dump())
    db.add(review)
    db.commit()
    db.refresh(review)
    return ReviewResponse.model_validate(review)


@router.put("/{review_id}", response_model=ReviewResponse)
def update_review(
    review_id: int,
    request: ReviewUpdate,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    review = db.query(Review).filter(Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Review not found")
    update_data = request.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(review, key, value)
    db.commit()
    db.refresh(review)
    return ReviewResponse.model_validate(review)


@router.delete("/{review_id}", response_model=MessageResponse)
def delete_review(
    review_id: int,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    review = db.query(Review).filter(Review.id == review_id).first()
    if not review:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Review not found")
    db.delete(review)
    db.commit()
    return MessageResponse(message="Review deleted successfully")
