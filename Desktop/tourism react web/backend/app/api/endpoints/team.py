from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.models import TeamMember, Admin
from app.schemas.schemas import TeamMemberCreate, TeamMemberUpdate, TeamMemberResponse, MessageResponse
from app.utils.auth import get_current_admin

router = APIRouter(prefix="/team", tags=["Team"])


@router.get("", response_model=list[TeamMemberResponse])
def list_team_members(db: Session = Depends(get_db)):
    return db.query(TeamMember).filter(TeamMember.is_active == True).order_by(
        TeamMember.sort_order.asc(), TeamMember.created_at.desc()
    ).all()


@router.get("/all", response_model=list[TeamMemberResponse])
def list_all_team_members(
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    return db.query(TeamMember).order_by(
        TeamMember.sort_order.asc(), TeamMember.created_at.desc()
    ).all()


@router.get("/{member_id}", response_model=TeamMemberResponse)
def get_team_member(member_id: int, db: Session = Depends(get_db)):
    member = db.query(TeamMember).filter(TeamMember.id == member_id).first()
    if not member:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Team member not found")
    return TeamMemberResponse.model_validate(member)


@router.post("", response_model=TeamMemberResponse, status_code=status.HTTP_201_CREATED)
def create_team_member(
    request: TeamMemberCreate,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    member = TeamMember(**request.model_dump())
    db.add(member)
    db.commit()
    db.refresh(member)
    return TeamMemberResponse.model_validate(member)


@router.put("/{member_id}", response_model=TeamMemberResponse)
def update_team_member(
    member_id: int,
    request: TeamMemberUpdate,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    member = db.query(TeamMember).filter(TeamMember.id == member_id).first()
    if not member:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Team member not found")
    update_data = request.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(member, key, value)
    db.commit()
    db.refresh(member)
    return TeamMemberResponse.model_validate(member)


@router.delete("/{member_id}", response_model=MessageResponse)
def delete_team_member(
    member_id: int,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    member = db.query(TeamMember).filter(TeamMember.id == member_id).first()
    if not member:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Team member not found")
    db.delete(member)
    db.commit()
    return MessageResponse(message="Team member deleted successfully")
