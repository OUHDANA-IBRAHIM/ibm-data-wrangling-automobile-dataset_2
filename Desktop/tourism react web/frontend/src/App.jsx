import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout'
import AdminLayout from './components/admin/AdminLayout'
import Home from './pages/Home'
import About from './pages/About'
import Packages from './pages/Packages'
import PackageDetail from './pages/PackageDetail'
import Gallery from './pages/Gallery'
import Blog from './pages/Blog'
import BlogPost from './pages/BlogPost'
import Contact from './pages/Contact'
import Booking from './pages/Booking'
import BookingConfirm from './pages/BookingConfirm'
import NotFound from './pages/NotFound'
import DynamicPage from './pages/DynamicPage'
import AdminLogin from './admin/pages/AdminLogin'
import AdminDashboard from './admin/pages/AdminDashboard'
import AdminPackages from './admin/pages/AdminPackages'
import AdminBookings from './admin/pages/AdminBookings'
import AdminGallery from './admin/pages/AdminGallery'
import AdminBlog from './admin/pages/AdminBlog'
import AdminTestimonials from './admin/pages/AdminTestimonials'
import AdminFAQ from './admin/pages/AdminFAQ'
import AdminSettings from './admin/pages/AdminSettings'
import AdminMedia from './admin/pages/AdminMedia'
import AdminPages from './admin/pages/AdminPages'
import AdminSEO from './admin/pages/AdminSEO'
import AdminTeam from './admin/pages/AdminTeam'
import AdminMessages from './admin/pages/AdminMessages'
import AdminReviews from './admin/pages/AdminReviews'
import ProtectedRoute from './components/admin/ProtectedRoute'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="packages" element={<Packages />} />
        <Route path="packages/:slug" element={<PackageDetail />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="blog" element={<Blog />} />
        <Route path="blog/:slug" element={<BlogPost />} />
        <Route path="contact" element={<Contact />} />
        <Route path="booking" element={<Booking />} />
        <Route path="booking/confirm/:id" element={<BookingConfirm />} />
        <Route path=":slug" element={<DynamicPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={
        <ProtectedRoute>
          <AdminLayout />
        </ProtectedRoute>
      }>
        <Route index element={<AdminDashboard />} />
        <Route path="packages" element={<AdminPackages />} />
        <Route path="bookings" element={<AdminBookings />} />
        <Route path="gallery" element={<AdminGallery />} />
        <Route path="blog" element={<AdminBlog />} />
        <Route path="testimonials" element={<AdminTestimonials />} />
        <Route path="faq" element={<AdminFAQ />} />
        <Route path="settings" element={<AdminSettings />} />
        <Route path="media" element={<AdminMedia />} />
        <Route path="pages" element={<AdminPages />} />
        <Route path="seo" element={<AdminSEO />} />
        <Route path="team" element={<AdminTeam />} />
        <Route path="messages" element={<AdminMessages />} />
        <Route path="reviews" element={<AdminReviews />} />
      </Route>
    </Routes>
  )
}

export default App
