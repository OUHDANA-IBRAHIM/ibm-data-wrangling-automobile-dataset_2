from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.models import Admin
from app.schemas.schemas import LoginRequest, TokenResponse, AdminCreate, AdminResponse
from app.utils.auth import hash_password, verify_password, create_access_token, get_current_admin

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/login", response_model=TokenResponse)
def login(request: LoginRequest, db: Session = Depends(get_db)):
    admin = db.query(Admin).filter(Admin.email == request.email).first()
    if not admin or not verify_password(request.password, admin.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    if not admin.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Account is inactive",
        )
    token = create_access_token(data={"sub": str(admin.id), "role": admin.role})
    return TokenResponse(
        access_token=token,
        admin=AdminResponse.model_validate(admin),
    )


@router.post("/register", response_model=TokenResponse)
def register(request: AdminCreate, db: Session = Depends(get_db)):
    existing = db.query(Admin).filter(
        (Admin.email == request.email) | (Admin.username == request.username)
    ).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email or username already exists",
        )
    admin = Admin(
        email=request.email,
        username=request.username,
        full_name=request.full_name,
        password_hash=hash_password(request.password),
        role=request.role,
    )
    db.add(admin)
    db.commit()
    db.refresh(admin)
    token = create_access_token(data={"sub": str(admin.id), "role": admin.role})
    return TokenResponse(
        access_token=token,
        admin=AdminResponse.model_validate(admin),
    )


@router.get("/me", response_model=AdminResponse)
def get_me(admin: Admin = Depends(get_current_admin)):
    return AdminResponse.model_validate(admin)
