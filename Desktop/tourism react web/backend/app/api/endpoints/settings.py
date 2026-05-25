from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.models import Setting, Admin
from app.schemas.schemas import SettingCreate, SettingUpdate, SettingResponse, MessageResponse
from app.utils.auth import get_current_admin

router = APIRouter(prefix="/settings", tags=["Settings"])


@router.get("", response_model=list[SettingResponse])
def get_all_settings(
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    return db.query(Setting).order_by(Setting.group, Setting.key).all()


@router.get("/public", response_model=dict)
def get_public_settings(db: Session = Depends(get_db)):
    settings = db.query(Setting).filter(Setting.is_public == True).all()
    return {s.key: s.value for s in settings}


@router.get("/{key}", response_model=SettingResponse)
def get_setting(
    key: str,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    setting = db.query(Setting).filter(Setting.key == key).first()
    if not setting:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Setting not found")
    return SettingResponse.model_validate(setting)


@router.post("", response_model=SettingResponse, status_code=status.HTTP_201_CREATED)
def create_setting(
    request: SettingCreate,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    existing = db.query(Setting).filter(Setting.key == request.key).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Setting key already exists",
        )
    setting = Setting(**request.model_dump())
    db.add(setting)
    db.commit()
    db.refresh(setting)
    return SettingResponse.model_validate(setting)


@router.put("/{key}", response_model=SettingResponse)
def update_setting(
    key: str,
    request: SettingUpdate,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    setting = db.query(Setting).filter(Setting.key == key).first()
    if not setting:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Setting not found")
    update_data = request.model_dump(exclude_unset=True)
    for k, v in update_data.items():
        setattr(setting, k, v)
    db.commit()
    db.refresh(setting)
    return SettingResponse.model_validate(setting)


@router.delete("/{key}", response_model=MessageResponse)
def delete_setting(
    key: str,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    setting = db.query(Setting).filter(Setting.key == key).first()
    if not setting:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Setting not found")
    db.delete(setting)
    db.commit()
    return MessageResponse(message="Setting deleted successfully")
