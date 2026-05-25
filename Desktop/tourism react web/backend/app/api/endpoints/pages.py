from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.models import Page, Admin
from app.schemas.schemas import PageCreate, PageUpdate, PageResponse, MessageResponse
from app.utils.auth import get_current_admin

router = APIRouter(prefix="/pages", tags=["Pages"])


@router.get("", response_model=list[PageResponse])
def list_pages(
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    return db.query(Page).order_by(Page.title).all()


@router.get("/public", response_model=list[PageResponse])
def list_published_pages(db: Session = Depends(get_db)):
    return db.query(Page).filter(Page.is_published == True).order_by(Page.title).all()


@router.get("/{slug}", response_model=PageResponse)
def get_page(slug: str, db: Session = Depends(get_db)):
    page = db.query(Page).filter(Page.slug == slug).first()
    if not page:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Page not found")
    return PageResponse.model_validate(page)


@router.post("", response_model=PageResponse, status_code=status.HTTP_201_CREATED)
def create_page(
    request: PageCreate,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    existing = db.query(Page).filter(Page.slug == request.slug).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A page with this slug already exists",
        )
    page = Page(**request.model_dump())
    db.add(page)
    db.commit()
    db.refresh(page)
    return PageResponse.model_validate(page)


@router.put("/{page_id}", response_model=PageResponse)
def update_page(
    page_id: int,
    request: PageUpdate,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    page = db.query(Page).filter(Page.id == page_id).first()
    if not page:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Page not found")
    update_data = request.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(page, key, value)
    db.commit()
    db.refresh(page)
    return PageResponse.model_validate(page)


@router.delete("/{page_id}", response_model=MessageResponse)
def delete_page(
    page_id: int,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    page = db.query(Page).filter(Page.id == page_id).first()
    if not page:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Page not found")
    db.delete(page)
    db.commit()
    return MessageResponse(message="Page deleted successfully")
