import math

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.models import Contact, Admin
from app.schemas.schemas import ContactCreate, ContactUpdate, ContactResponse, MessageResponse
from app.utils.auth import get_current_admin
from app.utils.email import send_contact_auto_reply

router = APIRouter(prefix="/contact", tags=["Contact"])


@router.post("", response_model=MessageResponse, status_code=status.HTTP_201_CREATED)
def create_contact(request: ContactCreate, db: Session = Depends(get_db)):
    contact = Contact(**request.model_dump())
    db.add(contact)
    db.commit()
    import asyncio
    try:
        asyncio.ensure_future(send_contact_auto_reply(request.model_dump()))
    except Exception:
        pass
    return MessageResponse(message="Thank you for your message. We will get back to you soon.")


@router.get("", response_model=list[ContactResponse])
def list_contacts(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    is_read: bool = None,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    query = db.query(Contact)
    if is_read is not None:
        query = query.filter(Contact.is_read == is_read)
    query = query.order_by(Contact.created_at.desc())
    items = query.offset((page - 1) * page_size).limit(page_size).all()
    return [ContactResponse.model_validate(c) for c in items]


@router.get("/{contact_id}", response_model=ContactResponse)
def get_contact(
    contact_id: int,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    contact = db.query(Contact).filter(Contact.id == contact_id).first()
    if not contact:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Contact message not found")
    return ContactResponse.model_validate(contact)


@router.put("/{contact_id}", response_model=ContactResponse)
def update_contact(
    contact_id: int,
    request: ContactUpdate,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    contact = db.query(Contact).filter(Contact.id == contact_id).first()
    if not contact:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Contact message not found")
    update_data = request.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(contact, key, value)
    db.commit()
    db.refresh(contact)
    return ContactResponse.model_validate(contact)


@router.delete("/{contact_id}", response_model=MessageResponse)
def delete_contact(
    contact_id: int,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    contact = db.query(Contact).filter(Contact.id == contact_id).first()
    if not contact:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Contact message not found")
    db.delete(contact)
    db.commit()
    return MessageResponse(message="Contact message deleted successfully")
