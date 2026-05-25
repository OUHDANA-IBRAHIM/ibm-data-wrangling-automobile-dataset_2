# 🎈 Marrakech Montgolfière - Premium Hot Air Balloon Tourism Website

A **premium, luxury tourism website** for hot air balloon experiences in Marrakech, Morocco. Built with modern technologies, featuring a dynamic admin dashboard, multi-language support, and complete booking management system.

## ✨ Features

### 🖥️ Public Website
- **Ultra-modern homepage** with cinematic video hero
- **9+ packages** with detailed pages (Classic, VIP, Royal, Romantic, etc.)
- **Multi-language**: English, French, Arabic
- **Responsive design** - mobile, tablet, desktop
- **SEO optimized** - meta tags, schema markup, sitemap
- **Booking system** - multi-step reservation with WhatsApp confirmation
- **Gallery** - masonry layout with lightbox
- **Blog** - SEO optimized with categories and tags
- **Contact** - form with Google Maps, WhatsApp integration

### 🔧 Admin Dashboard
- **Complete CMS** - manage all content without coding
- **Dashboard analytics** - bookings, revenue, stats
- **Package management** - CRUD with dynamic pricing
- **Booking management** - approve/cancel, status tracking
- **Media library** - upload images/videos with compression
- **Blog editor** - rich text with ReactQuill
- **SEO management** - meta titles, descriptions, OG tags
- **Settings** - site, contact, social, email configuration
- **Team management** - pilot profiles
- **Testimonial & Review management**
- **FAQ management**
- **Dynamic page builder**

### 🎨 Design
- Luxury gold/black/white color scheme
- Cinematic dark overlay design
- Framer Motion animations
- Parallax effects
- Swiper sliders
- Smooth scrolling

## 🛠️ Tech Stack

### Frontend
- **React 18** + **Vite** - Fast development & build
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - Premium animations
- **i18next** - Multi-language support
- **React Router** - Client-side routing
- **Swiper** - Touch sliders
- **Recharts** - Dashboard charts
- **ReactQuill** - Rich text editing

### Backend
- **FastAPI** - Modern Python web framework
- **SQLAlchemy** - ORM for database operations
- **PostgreSQL** - Primary database
- **JWT** - Authentication
- **Pydantic** - Data validation
- **Alembic** - Database migrations

### DevOps
- **Docker** + **Docker Compose**
- **Nginx** - Production server
- **Environment variables** for configuration

## 📋 Prerequisites

- Node.js 18+
- Python 3.12+
- PostgreSQL 15+
- Docker (optional)

## 🚀 Installation

### 1. Clone & Setup

```bash
git clone <repository-url>
cd tourism-react-web
```

### 2. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (Mac/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Set up database
# Create PostgreSQL database named 'balloon_tourism'

# Run migrations
alembic upgrade head

# Seed data (creates admin account)
python -m app.seed.seed

# Start backend
uvicorn app.main:app --reload --port 8000
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

### 4. Access the Website

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs
- **Admin Panel**: http://localhost:3000/admin/login

### 5. Docker Setup (Alternative)

```bash
# Build and run all services
docker-compose up --build

# Seed database
docker-compose exec backend python -m app.seed.seed
```

## 🔐 Default Admin Account

After seeding the database:

- **Email**: `Morocco@gmail.com`
- **Password**: `Morocco123`

## 📁 Project Structure

```
tourism-react-web/
├── frontend/                # React + Vite frontend
│   ├── public/             # Static assets
│   ├── src/
│   │   ├── admin/          # Admin dashboard pages
│   │   │   └── pages/      # Admin page components
│   │   ├── components/     # Reusable components
│   │   │   ├── admin/      # Admin layout & guards
│   │   │   ├── common/     # Common components
│   │   │   ├── home/       # Home page sections
│   │   │   └── layout/     # Navbar, Footer
│   │   ├── context/        # React context providers
│   │   ├── hooks/          # Custom hooks
│   │   ├── i18n/           # Multi-language setup
│   │   │   └── locales/    # Translation files
│   │   ├── pages/          # Public page components
│   │   ├── services/       # API service layer
│   │   ├── styles/         # Global CSS
│   │   └── utils/          # Helper functions
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
├── backend/                 # FastAPI backend
│   ├── app/
│   │   ├── api/
│   │   │   └── endpoints/  # API route handlers
│   │   ├── models/         # SQLAlchemy models
│   │   ├── schemas/        # Pydantic schemas
│   │   ├── services/       # Business logic
│   │   ├── utils/          # Utilities (auth, media, email)
│   │   └── seed/           # Database seed data
│   ├── migrations/         # Alembic migrations
│   ├── uploads/            # Uploaded media files
│   ├── requirements.txt
│   └── .env
├── docker-compose.yml
├── nginx.conf
└── README.md
```

## 🌍 API Endpoints

### Authentication
- `POST /api/auth/login` - Login
- `POST /api/auth/register` - Register (admin)
- `GET /api/auth/me` - Current user

### Packages
- `GET /api/packages` - List packages
- `GET /api/packages/featured` - Featured packages
- `GET /api/packages/{slug}` - Package detail
- `POST /api/packages` - Create (admin)
- `PUT /api/packages/{id}` - Update (admin)
- `DELETE /api/packages/{id}` - Delete (admin)

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings` - List (admin)
- `GET /api/bookings/{id}` - Booking detail
- `PUT /api/bookings/{id}` - Update status (admin)
- `DELETE /api/bookings/{id}` - Delete (admin)

### Content
- `GET /api/gallery` - Gallery items
- `GET /api/blog` - Blog posts
- `GET /api/blog/{slug}` - Blog post detail
- `GET /api/testimonials` - Testimonials
- `GET /api/faq` - FAQ items
- `POST /api/contact` - Contact form
- `GET /api/reviews` - Reviews

### Admin
- `GET /api/admin/dashboard/stats` - Dashboard stats
- `GET /api/admin/dashboard/recent-bookings` - Recent bookings
- `GET /api/settings` - All settings
- `PUT /api/settings/{key}` - Update setting
- `POST /api/media/upload` - Upload media

## 🔍 SEO Features

- Meta titles & descriptions per page
- Open Graph tags for social sharing
- JSON-LD structured data (Schema.org)
- XML Sitemap generation
- Robots.txt
- SEO-friendly URLs (slugs)
- Canonical URLs
- Optimized for keywords:
  - Hot air balloon Marrakech
  - Marrakech montgolfière
  - Balloon ride Morocco
  - Luxury Marrakech activities
  - Marrakech excursions

## 🌐 Multi-Language Support

| Language | Code | Direction |
|----------|------|-----------|
| English  | en   | LTR       |
| French   | fr   | LTR       |
| Arabic   | ar   | RTL       |

## 📸 Screenshots

*[Add screenshots here]*

## 🧪 Testing

```bash
# Frontend lint
cd frontend && npm run lint

# Backend (if tests added)
cd backend && pytest
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## 📄 License

This project is proprietary software. All rights reserved.

---

Built with ❤️ for Marrakech's premier hot air balloon experiences.
