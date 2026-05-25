import math
import uuid
from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models.models import Booking, BookingParticipant, Package, Admin, BookingStatus
from app.schemas.schemas import (
    BookingCreate, BookingUpdate, BookingResponse, BookingListResponse,
    BookingParticipantSchema, MessageResponse,
)
from app.utils.auth import get_current_admin

router = APIRouter(prefix="/bookings", tags=["Bookings"])


def _generate_reference() -> str:
    return f"BOK-{uuid.uuid4().hex[:8].upper()}"


@router.post("", response_model=BookingResponse, status_code=status.HTTP_201_CREATED)
def create_booking(request: BookingCreate, db: Session = Depends(get_db)):
    pkg = db.query(Package).filter(Package.id == request.package_id).first()
    if not pkg:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Package not found")
    if not pkg.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Package is not available")
    if request.num_participants > pkg.max_participants:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Maximum {pkg.max_participants} participants allowed",
        )

    total_price = (pkg.sale_price or pkg.price) * request.num_participants

    booking = Booking(
        booking_reference=_generate_reference(),
        package_id=request.package_id,
        status=BookingStatus.PENDING,
        booking_date=request.booking_date,
        booking_time=request.booking_time,
        num_participants=request.num_participants,
        total_price=total_price,
        customer_name=request.customer_name,
        customer_email=request.customer_email,
        customer_phone=request.customer_phone,
        special_requests=request.special_requests,
    )
    db.add(booking)
    db.flush()

    for p_data in request.participants:
        participant = BookingParticipant(booking_id=booking.id, **p_data.model_dump(exclude={"id"}))
        db.add(participant)

    pkg.booking_count = (pkg.booking_count or 0) + 1
    db.commit()
    db.refresh(booking)
    return BookingResponse.model_validate(booking)


@router.get("", response_model=BookingListResponse)
def list_bookings(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    status_filter: Optional[str] = Query(None, alias="status"),
    date_from: Optional[date] = None,
    date_to: Optional[date] = None,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    query = db.query(Booking).options(
        joinedload(Booking.package), joinedload(Booking.participants)
    )
    if status_filter:
        query = query.filter(Booking.status == status_filter)
    if date_from:
        query = query.filter(Booking.booking_date >= date_from)
    if date_to:
        query = query.filter(Booking.booking_date <= date_to)

    query = query.order_by(Booking.created_at.desc())
    total = query.count()
    total_pages = math.ceil(total / page_size)
    items = query.offset((page - 1) * page_size).limit(page_size).all()

    return BookingListResponse(
        items=[BookingResponse.model_validate(b) for b in items],
        total=total, page=page, page_size=page_size, total_pages=total_pages,
    )


@router.get("/{booking_id}", response_model=BookingResponse)
def get_booking(booking_id: int, db: Session = Depends(get_db)):
    booking = db.query(Booking).options(
        joinedload(Booking.package), joinedload(Booking.participants)
    ).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found")
    return BookingResponse.model_validate(booking)


@router.put("/{booking_id}", response_model=BookingResponse)
def update_booking(
    booking_id: int,
    request: BookingUpdate,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    booking = db.query(Booking).options(
        joinedload(Booking.package), joinedload(Booking.participants)
    ).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found")

    update_data = request.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(booking, key, value)
    db.commit()
    db.refresh(booking)
    return BookingResponse.model_validate(booking)


@router.delete("/{booking_id}", response_model=MessageResponse)
def delete_booking(
    booking_id: int,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    booking = db.query(Booking).filter(Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found")
    db.delete(booking)
    db.commit()
    return MessageResponse(message="Booking deleted successfully")
