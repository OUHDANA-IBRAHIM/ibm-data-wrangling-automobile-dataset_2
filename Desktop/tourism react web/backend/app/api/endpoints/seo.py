from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.models import SEOMetadata, Admin
from app.schemas.schemas import SEOCreate, SEOUpdate, SEOResponse, MessageResponse
from app.utils.auth import get_current_admin

router = APIRouter(prefix="/seo", tags=["SEO"])


@router.get("", response_model=list[SEOResponse])
def list_seo_metadata(
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    return db.query(SEOMetadata).order_by(SEOMetadata.page).all()


@router.get("/{page}", response_model=SEOResponse)
def get_seo_metadata(page: str, db: Session = Depends(get_db)):
    seo = db.query(SEOMetadata).filter(SEOMetadata.page == page).first()
    if not seo:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="SEO metadata not found for this page")
    return SEOResponse.model_validate(seo)


@router.post("", response_model=SEOResponse, status_code=status.HTTP_201_CREATED)
def create_seo_metadata(
    request: SEOCreate,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    existing = db.query(SEOMetadata).filter(SEOMetadata.page == request.page).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="SEO metadata for this page already exists",
        )
    seo = SEOMetadata(**request.model_dump())
    db.add(seo)
    db.commit()
    db.refresh(seo)
    return SEOResponse.model_validate(seo)


@router.put("/{page}", response_model=SEOResponse)
def update_seo_metadata(
    page: str,
    request: SEOUpdate,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    seo = db.query(SEOMetadata).filter(SEOMetadata.page == page).first()
    if not seo:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="SEO metadata not found")
    update_data = request.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(seo, key, value)
    db.commit()
    db.refresh(seo)
    return SEOResponse.model_validate(seo)


@router.delete("/{page}", response_model=MessageResponse)
def delete_seo_metadata(
    page: str,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    seo = db.query(SEOMetadata).filter(SEOMetadata.page == page).first()
    if not seo:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="SEO metadata not found")
    db.delete(seo)
    db.commit()
    return MessageResponse(message="SEO metadata deleted successfully")
