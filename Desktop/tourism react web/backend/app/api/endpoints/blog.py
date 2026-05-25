import math
from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.models.models import BlogPost, BlogCategory, Comment, Admin
from app.schemas.schemas import (
    BlogPostCreate, BlogPostUpdate, BlogPostResponse, BlogPostListResponse,
    BlogCategoryCreate, BlogCategoryResponse,
    CommentCreate, CommentResponse, MessageResponse,
)
from app.utils.auth import get_current_admin
from app.utils.media import slugify

router = APIRouter(prefix="/blog", tags=["Blog"])


# ─── Categories ────────────────────────────────────────────

@router.get("/categories", response_model=list[BlogCategoryResponse])
def list_categories(db: Session = Depends(get_db)):
    return db.query(BlogCategory).order_by(BlogCategory.name).all()


@router.post("/categories", response_model=BlogCategoryResponse, status_code=status.HTTP_201_CREATED)
def create_category(
    request: BlogCategoryCreate,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    data = request.model_dump()
    data["slug"] = data.get("slug") or slugify(data["name"])
    if db.query(BlogCategory).filter(BlogCategory.slug == data["slug"]).first():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Category already exists")
    cat = BlogCategory(**data)
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return BlogCategoryResponse.model_validate(cat)


# ─── Posts ─────────────────────────────────────────────────

@router.get("/posts", response_model=BlogPostListResponse)
def list_posts(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    category_slug: Optional[str] = None,
    tag: Optional[str] = None,
    published_only: bool = True,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
):
    query = db.query(BlogPost).options(joinedload(BlogPost.category))
    if published_only:
        query = query.filter(BlogPost.is_published == True)
    if category_slug:
        query = query.join(BlogCategory).filter(BlogCategory.slug == category_slug)
    if tag:
        query = query.filter(BlogPost.tags.contains(tag))
    if search:
        query = query.filter(BlogPost.title.ilike(f"%{search}%"))
    query = query.order_by(BlogPost.published_at.desc().nullslast(), BlogPost.created_at.desc())

    total = query.count()
    total_pages = math.ceil(total / page_size)
    items = query.offset((page - 1) * page_size).limit(page_size).all()

    return BlogPostListResponse(
        items=[BlogPostResponse.model_validate(p) for p in items],
        total=total, page=page, page_size=page_size, total_pages=total_pages,
    )


@router.get("/posts/{slug}", response_model=BlogPostResponse)
def get_post(slug: str, db: Session = Depends(get_db)):
    post = db.query(BlogPost).options(
        joinedload(BlogPost.category), joinedload(BlogPost.comments)
    ).filter(BlogPost.slug == slug).first()
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found")
    post.view_count = (post.view_count or 0) + 1
    db.commit()
    return BlogPostResponse.model_validate(post)


@router.post("/posts", response_model=BlogPostResponse, status_code=status.HTTP_201_CREATED)
def create_post(
    request: BlogPostCreate,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    data = request.model_dump()
    data["slug"] = data.get("slug") or slugify(request.title)
    if db.query(BlogPost).filter(BlogPost.slug == data["slug"]).first():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Post slug already exists")
    if request.is_published and not request.published_at:
        data["published_at"] = datetime.utcnow()
    post = BlogPost(**data)
    db.add(post)
    db.commit()
    db.refresh(post)
    return BlogPostResponse.model_validate(post)


@router.put("/posts/{post_id}", response_model=BlogPostResponse)
def update_post(
    post_id: int,
    request: BlogPostUpdate,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    post = db.query(BlogPost).filter(BlogPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found")
    update_data = request.model_dump(exclude_unset=True)
    if "slug" in update_data and not update_data["slug"]:
        update_data["slug"] = slugify(update_data.get("title") or post.title)
    if "slug" in update_data:
        existing = db.query(BlogPost).filter(
            BlogPost.slug == update_data["slug"],
            BlogPost.id != post_id,
        ).first()
        if existing:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Post slug already exists")
    if "is_published" in update_data and update_data["is_published"] and not post.published_at:
        update_data["published_at"] = datetime.utcnow()
    for key, value in update_data.items():
        setattr(post, key, value)
    db.commit()
    db.refresh(post)
    return BlogPostResponse.model_validate(post)


@router.delete("/posts/{post_id}", response_model=MessageResponse)
def delete_post(
    post_id: int,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    post = db.query(BlogPost).filter(BlogPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found")
    db.delete(post)
    db.commit()
    return MessageResponse(message="Post deleted successfully")


# ─── Comments ──────────────────────────────────────────────

@router.get("/posts/{post_id}/comments", response_model=list[CommentResponse])
def list_comments(post_id: int, db: Session = Depends(get_db)):
    return db.query(Comment).filter(Comment.post_id == post_id).order_by(Comment.created_at.desc()).all()


@router.post("/posts/{post_id}/comments", response_model=CommentResponse, status_code=status.HTTP_201_CREATED)
def create_comment(post_id: int, request: CommentCreate, db: Session = Depends(get_db)):
    post = db.query(BlogPost).filter(BlogPost.id == post_id).first()
    if not post:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Post not found")
    comment = Comment(post_id=post_id, **request.model_dump())
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return CommentResponse.model_validate(comment)


@router.delete("/comments/{comment_id}", response_model=MessageResponse)
def delete_comment(
    comment_id: int,
    db: Session = Depends(get_db),
    admin: Admin = Depends(get_current_admin),
):
    comment = db.query(Comment).filter(Comment.id == comment_id).first()
    if not comment:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Comment not found")
    db.delete(comment)
    db.commit()
    return MessageResponse(message="Comment deleted successfully")
