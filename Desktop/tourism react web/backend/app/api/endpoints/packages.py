import math
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models.models import Package, PackageImage, PackageFeature, Admin
from app.schemas.schemas import (
    PackageCreate, PackageUpdate, PackageResponse, PackageListResponse,
    PackageImageSchema, PackageFeatureSchema, MessageResponse,
)
from app.utils.auth import get_current_admin
from app.utils.media import slugify

router = APIRouter(prefix="/packages", tags=["Packages"])


def _load_package(db: Session, package_id: int) -> Package:
    pkg = db.query(Package).options(
        joinedload(Package.images), joinedload(Package.features)
    ).filter(Package.id == package_id).first()
    if not pkg:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Package not found")
    return pkg


@router.get("", response_model=PackageListResponse)
def list_packages(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    search: Optional[str] = None,
    is_featured: Optional[bool] = None,
    is_active: Optional[bool] = None,
    show_all: bool = Query(False),
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    sort: Optional[str] = "created_at",
    order: Optional[str] = "desc",
    db: Session = Depends(get_db),
):
    query = db.query(Package).options(
        joinedload(Package.images), joinedload(Package.features)
    )

    if search:
        query = query.filter(Package.title.ilike(f"%{search}%"))
    if is_featured is not None:
        query = query.filter(Package.is_featured == is_featured)
    if not show_all:
        query = query.filter(Package.is_active == True)
    if min_price is not None:
        query = query.filter(Package.price >= min_price)
    if max_price is not None:
        query = query.filter(Package.price <= max_price)

    sort_col = getattr(Package, sort, Package.created_at)
    if order == "asc":
        query = query.order_by(sort_col.asc())
    else:
        query = query.order_by(sort_col.desc())

    total = query.count()
    total_pages = math.ceil(total / page_size)
    items = query.offset((page - 1) * page_size).limit(page_size).all()

    return PackageListResponse(
        items=[PackageResponse.model_validate(p) for p in items],
        total=total, page=page, page_size=page_size, total_pages=total_pages,
    )


@router.get("/featured", response_model=list[PackageResponse])
def featured_packages(db: Session = Depends(get_db)):
    packages = db.query(Package).options(
        joinedload(Package.images), joinedload(Package.features)
    ).filter(Package.is_featured == True, Package.is_active == True).all()
    return [PackageResponse.model_validate(p) for p in packages]


@router.get("/{slug}", response_model=PackageResponse)
def get_package(slug: str, db: Session = Depends(get_db)):
    pkg = db.query(Package).options(
        joinedload(Package.images), joinedload(Package.features)
    ).filter(Package.slug == slug).first()
    if not pkg:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Package not found")
    return PackageResponse.model_validate(pkg)


@router.post("", response_model=PackageResponse, status_code=status.HTTP_201_CREATED)
def create_package(
    request: PackageCreate,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    slug = request.slug or slugify(request.title)
    if db.query(Package).filter(Package.slug == slug).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Package with slug '{slug}' already exists",
        )
    pkg = Package(**request.model_dump(exclude={"images", "features"}))
    pkg.slug = slug
    db.add(pkg)
    db.flush()

    for img_data in request.images:
        img = PackageImage(package_id=pkg.id, **img_data.model_dump())
        db.add(img)
    for feat_data in request.features:
        feat = PackageFeature(package_id=pkg.id, **feat_data.model_dump())
        db.add(feat)

    db.commit()
    db.refresh(pkg)
    return PackageResponse.model_validate(_load_package(db, pkg.id))


@router.put("/{package_id}", response_model=PackageResponse)
def update_package(
    package_id: int,
    request: PackageUpdate,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    pkg = _load_package(db, package_id)
    update_data = request.model_dump(exclude_unset=True, exclude={"images", "features"})
    for key, value in update_data.items():
        setattr(pkg, key, value)

    if request.images is not None:
        for image in list(pkg.images):
            db.delete(image)
        db.flush()
        for img_data in request.images:
            img = PackageImage(package_id=pkg.id, **img_data.model_dump(exclude={"id"}))
            db.add(img)

    if request.features is not None:
        for feature in list(pkg.features):
            db.delete(feature)
        db.flush()
        for feat_data in request.features:
            feat = PackageFeature(package_id=pkg.id, **feat_data.model_dump(exclude={"id"}))
            db.add(feat)

    db.commit()
    db.refresh(pkg)
    return PackageResponse.model_validate(_load_package(db, pkg.id))


@router.delete("/{package_id}", response_model=MessageResponse)
def delete_package(
    package_id: int,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    pkg = db.query(Package).filter(Package.id == package_id).first()
    if not pkg:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Package not found")
    db.delete(pkg)
    db.commit()
    return MessageResponse(message="Package deleted successfully")
