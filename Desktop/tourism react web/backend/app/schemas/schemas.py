from datetime import date, datetime, time
from typing import Optional, Any
from pydantic import BaseModel, EmailStr, Field, field_validator
import re


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9-]", "", text.lower().replace(" ", "-"))


# ─── General ───────────────────────────────────────────────

class MessageResponse(BaseModel):
    message: str
    success: bool = True


class PaginatedResponse(BaseModel):
    items: list
    total: int
    page: int
    page_size: int
    total_pages: int


# ─── Auth ──────────────────────────────────────────────────

class LoginRequest(BaseModel):
    email: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    admin: Optional["AdminResponse"] = None


class AdminCreate(BaseModel):
    email: EmailStr
    username: str
    full_name: str
    password: str
    role: str = "admin"


class AdminUpdate(BaseModel):
    email: Optional[EmailStr] = None
    username: Optional[str] = None
    full_name: Optional[str] = None
    password: Optional[str] = None
    role: Optional[str] = None
    is_active: Optional[bool] = None


class AdminResponse(BaseModel):
    id: int
    email: str
    username: str
    full_name: str
    role: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ─── User ──────────────────────────────────────────────────

class UserCreate(BaseModel):
    email: EmailStr
    full_name: str
    phone: Optional[str] = None
    password: str


class UserResponse(BaseModel):
    id: int
    email: str
    full_name: str
    phone: Optional[str] = None
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Package ───────────────────────────────────────────────

class PackageFeatureSchema(BaseModel):
    id: Optional[int] = None
    feature: str
    icon: Optional[str] = None
    sort_order: int = 0

    class Config:
        from_attributes = True


class PackageImageSchema(BaseModel):
    id: Optional[int] = None
    image_url: str
    alt_text: Optional[str] = None
    is_primary: bool = False
    sort_order: int = 0

    class Config:
        from_attributes = True


class PackageCreate(BaseModel):
    title: str
    slug: Optional[str] = None
    description: str
    short_description: Optional[str] = None
    price: float
    sale_price: Optional[float] = None
    duration: str
    max_participants: int = 2
    location: Optional[str] = None
    includes: Optional[Any] = None
    itinerary: Optional[Any] = None
    is_featured: bool = False
    is_active: bool = True
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None
    images: list[PackageImageSchema] = []
    features: list[PackageFeatureSchema] = []

    @field_validator("slug", mode="before")
    @classmethod
    def generate_slug(cls, v, info):
        if not v and info.data.get("title"):
            return slugify(info.data["title"])
        return v


class PackageUpdate(BaseModel):
    title: Optional[str] = None
    slug: Optional[str] = None
    description: Optional[str] = None
    short_description: Optional[str] = None
    price: Optional[float] = None
    sale_price: Optional[float] = None
    duration: Optional[str] = None
    max_participants: Optional[int] = None
    location: Optional[str] = None
    includes: Optional[Any] = None
    itinerary: Optional[Any] = None
    is_featured: Optional[bool] = None
    is_active: Optional[bool] = None
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None
    images: Optional[list[PackageImageSchema]] = None
    features: Optional[list[PackageFeatureSchema]] = None


class PackageResponse(BaseModel):
    id: int
    title: str
    slug: str
    description: str
    short_description: Optional[str] = None
    price: float
    sale_price: Optional[float] = None
    duration: str
    max_participants: int
    location: Optional[str] = None
    includes: Optional[Any] = None
    itinerary: Optional[Any] = None
    is_featured: bool
    is_active: bool
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None
    booking_count: int
    images: list[PackageImageSchema] = []
    features: list[PackageFeatureSchema] = []
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class PackageListResponse(BaseModel):
    items: list[PackageResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


# ─── Booking ───────────────────────────────────────────────

class BookingParticipantSchema(BaseModel):
    id: Optional[int] = None
    full_name: str
    age: Optional[int] = None
    weight: Optional[float] = None
    notes: Optional[str] = None

    class Config:
        from_attributes = True


class BookingCreate(BaseModel):
    package_id: int
    booking_date: date
    booking_time: Optional[time] = None
    num_participants: int = 1
    customer_name: str
    customer_email: EmailStr
    customer_phone: Optional[str] = None
    special_requests: Optional[str] = None
    participants: list[BookingParticipantSchema] = []


class BookingUpdate(BaseModel):
    status: Optional[str] = None
    payment_status: Optional[str] = None
    is_paid: Optional[bool] = None
    notes: Optional[str] = None


class BookingResponse(BaseModel):
    id: int
    booking_reference: str
    user_id: Optional[int] = None
    package_id: int
    status: str
    booking_date: date
    booking_time: Optional[time] = None
    num_participants: int
    total_price: float
    currency: str
    customer_name: str
    customer_email: str
    customer_phone: Optional[str] = None
    special_requests: Optional[str] = None
    payment_status: str
    is_paid: bool
    notes: Optional[str] = None
    participants: list[BookingParticipantSchema] = []
    package: Optional[PackageResponse] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class BookingListResponse(BaseModel):
    items: list[BookingResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


# ─── Testimonial ──────────────────────────────────────────

class TestimonialCreate(BaseModel):
    name: str
    location: Optional[str] = None
    avatar_url: Optional[str] = None
    content: str
    rating: int = 5
    package_id: Optional[int] = None
    is_featured: bool = False
    is_active: bool = True


class TestimonialUpdate(BaseModel):
    name: Optional[str] = None
    location: Optional[str] = None
    avatar_url: Optional[str] = None
    content: Optional[str] = None
    rating: Optional[int] = None
    package_id: Optional[int] = None
    is_featured: Optional[bool] = None
    is_active: Optional[bool] = None


class TestimonialResponse(BaseModel):
    id: int
    name: str
    location: Optional[str] = None
    avatar_url: Optional[str] = None
    content: str
    rating: int
    package_id: Optional[int] = None
    is_featured: bool
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Gallery ──────────────────────────────────────────────

class GalleryCreate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    image_url: str
    thumbnail_url: Optional[str] = None
    category: Optional[str] = None
    is_featured: bool = False
    sort_order: int = 0


class GalleryUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    thumbnail_url: Optional[str] = None
    category: Optional[str] = None
    is_featured: Optional[bool] = None
    sort_order: Optional[int] = None


class GalleryResponse(BaseModel):
    id: int
    title: Optional[str] = None
    description: Optional[str] = None
    image_url: str
    thumbnail_url: Optional[str] = None
    category: Optional[str] = None
    is_featured: bool
    sort_order: int
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Blog ─────────────────────────────────────────────────

class BlogCategoryCreate(BaseModel):
    name: str
    slug: Optional[str] = None
    description: Optional[str] = None

    @field_validator("slug", mode="before")
    @classmethod
    def generate_slug(cls, v, info):
        if not v and info.data.get("name"):
            return slugify(info.data["name"])
        return v


class BlogCategoryResponse(BaseModel):
    id: int
    name: str
    slug: str
    description: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class BlogPostCreate(BaseModel):
    title: str
    slug: Optional[str] = None
    excerpt: Optional[str] = None
    content: str
    cover_image: Optional[str] = None
    author: Optional[str] = None
    category_id: Optional[int] = None
    tags: Optional[Any] = None
    is_published: bool = False
    published_at: Optional[datetime] = None
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None

    @field_validator("slug", mode="before")
    @classmethod
    def generate_slug(cls, v, info):
        if not v and info.data.get("title"):
            return slugify(info.data["title"])
        return v


class BlogPostUpdate(BaseModel):
    title: Optional[str] = None
    slug: Optional[str] = None
    excerpt: Optional[str] = None
    content: Optional[str] = None
    cover_image: Optional[str] = None
    author: Optional[str] = None
    category_id: Optional[int] = None
    tags: Optional[Any] = None
    is_published: Optional[bool] = None
    published_at: Optional[datetime] = None
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None


class BlogPostResponse(BaseModel):
    id: int
    title: str
    slug: str
    excerpt: Optional[str] = None
    content: str
    cover_image: Optional[str] = None
    author: Optional[str] = None
    category_id: Optional[int] = None
    category: Optional[BlogCategoryResponse] = None
    tags: Optional[Any] = None
    is_published: bool
    published_at: Optional[datetime] = None
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None
    view_count: int
    comments: list["CommentResponse"] = []
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class BlogPostListResponse(BaseModel):
    items: list[BlogPostResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class CommentCreate(BaseModel):
    author_name: str
    author_email: EmailStr
    content: str


class CommentUpdate(BaseModel):
    is_approved: Optional[bool] = None
    content: Optional[str] = None


class CommentResponse(BaseModel):
    id: int
    post_id: int
    user_id: Optional[int] = None
    author_name: str
    author_email: str
    content: str
    is_approved: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ─── FAQ ──────────────────────────────────────────────────

class FAQCreate(BaseModel):
    question: str
    answer: str
    category: Optional[str] = None
    sort_order: int = 0
    is_active: bool = True


class FAQUpdate(BaseModel):
    question: Optional[str] = None
    answer: Optional[str] = None
    category: Optional[str] = None
    sort_order: Optional[int] = None
    is_active: Optional[bool] = None


class FAQResponse(BaseModel):
    id: int
    question: str
    answer: str
    category: Optional[str] = None
    sort_order: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Contact ──────────────────────────────────────────────

class ContactCreate(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    subject: str
    message: str


class ContactUpdate(BaseModel):
    is_read: Optional[bool] = None
    is_replied: Optional[bool] = None
    reply: Optional[str] = None


class ContactResponse(BaseModel):
    id: int
    name: str
    email: str
    phone: Optional[str] = None
    subject: str
    message: str
    is_read: bool
    is_replied: bool
    reply: Optional[str] = None
    replied_at: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Review ───────────────────────────────────────────────

class ReviewCreate(BaseModel):
    package_id: Optional[int] = None
    rating: int = Field(ge=1, le=5)
    title: Optional[str] = None
    content: str


class ReviewUpdate(BaseModel):
    rating: Optional[int] = Field(None, ge=1, le=5)
    title: Optional[str] = None
    content: Optional[str] = None
    is_approved: Optional[bool] = None
    is_featured: Optional[bool] = None


class ReviewResponse(BaseModel):
    id: int
    user_id: Optional[int] = None
    package_id: Optional[int] = None
    rating: int
    title: Optional[str] = None
    content: str
    is_approved: bool
    is_featured: bool
    user: Optional[UserResponse] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Settings ─────────────────────────────────────────────

class SettingCreate(BaseModel):
    key: str
    value: str
    group: str = "general"
    is_public: bool = False


class SettingUpdate(BaseModel):
    value: Optional[str] = None
    group: Optional[str] = None
    is_public: Optional[bool] = None


class SettingResponse(BaseModel):
    id: int
    key: str
    value: Optional[str] = None
    group: str
    is_public: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ─── SEO ──────────────────────────────────────────────────

class SEOCreate(BaseModel):
    page: str
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None
    meta_keywords: Optional[str] = None
    og_image: Optional[str] = None
    og_title: Optional[str] = None
    og_description: Optional[str] = None
    canonical_url: Optional[str] = None
    schema_markup: Optional[Any] = None


class SEOUpdate(BaseModel):
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None
    meta_keywords: Optional[str] = None
    og_image: Optional[str] = None
    og_title: Optional[str] = None
    og_description: Optional[str] = None
    canonical_url: Optional[str] = None
    schema_markup: Optional[Any] = None


class SEOResponse(BaseModel):
    id: int
    page: str
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None
    meta_keywords: Optional[str] = None
    og_image: Optional[str] = None
    og_title: Optional[str] = None
    og_description: Optional[str] = None
    canonical_url: Optional[str] = None
    schema_markup: Optional[Any] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Page ─────────────────────────────────────────────────

class PageCreate(BaseModel):
    title: str
    slug: Optional[str] = None
    content: Optional[str] = None
    template: str = "default"
    is_published: bool = False
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None

    @field_validator("slug", mode="before")
    @classmethod
    def generate_slug(cls, v, info):
        if not v and info.data.get("title"):
            return slugify(info.data["title"])
        return v


class PageUpdate(BaseModel):
    title: Optional[str] = None
    slug: Optional[str] = None
    content: Optional[str] = None
    template: Optional[str] = None
    is_published: Optional[bool] = None
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None


class PageResponse(BaseModel):
    id: int
    title: str
    slug: str
    content: Optional[str] = None
    template: str
    is_published: bool
    meta_title: Optional[str] = None
    meta_description: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


# ─── Media ─────────────────────────────────────────────────

class MediaFileResponse(BaseModel):
    id: int
    filename: str
    original_filename: str
    file_path: str
    thumbnail_path: Optional[str] = None
    file_size: Optional[int] = None
    mime_type: Optional[str] = None
    alt_text: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Team ─────────────────────────────────────────────────

class TeamMemberCreate(BaseModel):
    name: str
    position: str
    bio: Optional[str] = None
    photo_url: Optional[str] = None
    email: Optional[str] = None
    social_links: Optional[Any] = None
    sort_order: int = 0
    is_active: bool = True


class TeamMemberUpdate(BaseModel):
    name: Optional[str] = None
    position: Optional[str] = None
    bio: Optional[str] = None
    photo_url: Optional[str] = None
    email: Optional[str] = None
    social_links: Optional[Any] = None
    sort_order: Optional[int] = None
    is_active: Optional[bool] = None


class TeamMemberResponse(BaseModel):
    id: int
    name: str
    position: str
    bio: Optional[str] = None
    photo_url: Optional[str] = None
    email: Optional[str] = None
    social_links: Optional[Any] = None
    sort_order: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Newsletter ───────────────────────────────────────────

class NewsletterCreate(BaseModel):
    email: EmailStr
    name: Optional[str] = None


class NewsletterResponse(BaseModel):
    id: int
    email: str
    name: Optional[str] = None
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True
