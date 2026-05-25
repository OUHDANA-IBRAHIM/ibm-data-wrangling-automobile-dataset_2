from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy.exc import OperationalError

from app.config import settings
from app.database import engine, Base, create_database_if_missing
from app.api.endpoints import (
    auth, packages, bookings, gallery, blog, testimonials, faq,
    settings as settings_router, contact, media, reviews, team,
    seo, admin, pages,
)

app_description = """
## Luxury Hot Air Balloon Tourism API

Welcome to the premium balloon tourism experience API. This backend powers:
- **Package Management**: Browse and manage luxury balloon tours
- **Booking System**: Complete booking lifecycle with participant management
- **Content Management**: Gallery, testimonials, blog, and FAQ
- **Admin Dashboard**: Analytics and management tools
- **SEO & Settings**: Dynamic page content and metadata management
"""


@asynccontextmanager
async def lifespan(app: FastAPI):
    Path(settings.UPLOAD_DIR).mkdir(parents=True, exist_ok=True)
    try:
        Base.metadata.create_all(bind=engine)
    except OperationalError as exc:
        error_message = str(exc).lower()
        if "does not exist" in error_message and "database" in error_message:
            create_database_if_missing()
            Base.metadata.create_all(bind=engine)
        else:
            raise
    yield


app = FastAPI(
    title="Balloon Tourism API",
    description=app_description,
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

uploads_path = Path(settings.UPLOAD_DIR)
if uploads_path.exists():
    app.mount("/uploads", StaticFiles(directory=str(uploads_path)), name="uploads")

app.include_router(auth.router)
app.include_router(packages.router)
app.include_router(bookings.router)
app.include_router(gallery.router)
app.include_router(blog.router)
app.include_router(testimonials.router)
app.include_router(faq.router)
app.include_router(settings_router.router)
app.include_router(contact.router)
app.include_router(media.router)
app.include_router(reviews.router)
app.include_router(team.router)
app.include_router(seo.router)
app.include_router(admin.router)
app.include_router(pages.router)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error", "success": False},
    )


@app.get("/")
def root():
    return {
        "name": "Balloon Tourism API",
        "version": "1.0.0",
        "docs": "/docs",
    }


@app.get("/health")
def health():
    return {"status": "healthy"}
