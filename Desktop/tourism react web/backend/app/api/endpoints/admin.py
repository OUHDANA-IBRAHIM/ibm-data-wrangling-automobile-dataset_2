from datetime import datetime, timedelta

from fastapi import APIRouter, Depends, status
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.models import Admin, Booking, Contact, Package, Newsletter
from app.utils.auth import get_current_admin

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/dashboard/stats")
def get_dashboard_stats(
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    today = datetime.utcnow().date()
    month_start = today.replace(day=1)

    total_bookings = db.query(func.count(Booking.id)).scalar()
    total_revenue = db.query(func.coalesce(func.sum(Booking.total_price), 0)).filter(
        Booking.is_paid == True
    ).scalar()
    total_packages = db.query(func.count(Package.id)).scalar()
    total_contacts = db.query(func.count(Contact.id)).scalar()
    unread_contacts = db.query(func.count(Contact.id)).filter(Contact.is_read == False).scalar()
    pending_bookings = db.query(func.count(Booking.id)).filter(Booking.status == "pending").scalar()
    confirmed_bookings = db.query(func.count(Booking.id)).filter(Booking.status == "confirmed").scalar()
    completed_bookings = db.query(func.count(Booking.id)).filter(Booking.status == "completed").scalar()
    cancelled_bookings = db.query(func.count(Booking.id)).filter(Booking.status == "cancelled").scalar()
    total_subscribers = db.query(func.count(Newsletter.id)).filter(Newsletter.is_active == True).scalar()
    monthly_bookings = db.query(func.count(Booking.id)).filter(
        Booking.created_at >= month_start
    ).scalar()
    monthly_revenue = db.query(func.coalesce(func.sum(Booking.total_price), 0)).filter(
        Booking.is_paid == True, Booking.created_at >= month_start
    ).scalar()

    return {
        "total_bookings": total_bookings,
        "total_revenue": float(total_revenue),
        "total_packages": total_packages,
        "total_contacts": total_contacts,
        "unread_contacts": unread_contacts,
        "pending_bookings": pending_bookings,
        "confirmed_bookings": confirmed_bookings,
        "completed_bookings": completed_bookings,
        "cancelled_bookings": cancelled_bookings,
        "total_subscribers": total_subscribers,
        "monthly_bookings": monthly_bookings,
        "monthly_revenue": float(monthly_revenue),
    }


@router.get("/dashboard/recent-bookings")
def get_recent_bookings(
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    bookings = db.query(Booking).order_by(Booking.created_at.desc()).limit(10).all()
    return [
        {
            "id": b.id,
            "booking_reference": b.booking_reference,
            "customer_name": b.customer_name,
            "customer_email": b.customer_email,
            "status": b.status.value if hasattr(b.status, "value") else b.status,
            "total_price": b.total_price,
            "booking_date": b.booking_date.isoformat() if b.booking_date else None,
            "created_at": b.created_at.isoformat(),
        }
        for b in bookings
    ]
