import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiGrid, FiPackage, FiCalendar, FiImage, FiEdit3, FiStar,
  FiHelpCircle, FiUsers, FiMessageSquare, FiHeart, FiCamera,
  FiFile, FiSearch, FiSettings, FiMenu, FiX, FiLogOut,
  FiChevronLeft, FiBell, FiUser,
} from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const menuItems = [
  { path: '/admin', icon: FiGrid, label: 'Dashboard', end: true },
  { path: '/admin/packages', icon: FiPackage, label: 'Packages' },
  { path: '/admin/bookings', icon: FiCalendar, label: 'Bookings' },
  { path: '/admin/gallery', icon: FiImage, label: 'Gallery' },
  { path: '/admin/blog', icon: FiEdit3, label: 'Blog' },
  { path: '/admin/testimonials', icon: FiStar, label: 'Testimonials' },
  { path: '/admin/faq', icon: FiHelpCircle, label: 'FAQ' },
  { path: '/admin/team', icon: FiUsers, label: 'Team' },
  { path: '/admin/messages', icon: FiMessageSquare, label: 'Messages' },
  { path: '/admin/reviews', icon: FiHeart, label: 'Reviews' },
  { path: '/admin/media', icon: FiCamera, label: 'Media' },
  { path: '/admin/pages', icon: FiFile, label: 'Pages' },
  { path: '/admin/seo', icon: FiSearch, label: 'SEO' },
  { path: '/admin/settings', icon: FiSettings, label: 'Settings' },
]

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully')
    navigate('/admin/login')
  }

  return (
    <div className="admin-shell min-h-screen bg-gray-50 flex">
      <AnimatePresence mode="wait">
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? 260 : 72 }}
        className={`fixed lg:static inset-y-0 left-0 z-50 bg-white border-r border-gray-200 flex flex-col transition-all duration-300 shadow-sm ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex items-center gap-3 px-4 h-16 border-b border-gray-200">
          <div className="w-9 h-9 bg-orange-500 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md shadow-orange-500/20">
            <span className="text-sm">🎈</span>
          </div>
          {sidebarOpen && (
            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="font-playfair text-gray-900 text-lg font-bold whitespace-nowrap">
              Admin Panel
            </motion.span>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-0.5">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-orange-50 text-orange-600 font-semibold border border-orange-200'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50 border border-transparent'
                }`
              }
            >
              <item.icon size={18} className="flex-shrink-0" />
              {sidebarOpen && <span className="text-sm whitespace-nowrap">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-gray-200">
          <button onClick={() => setSidebarOpen(!sidebarOpen)}
            className="hidden lg:flex w-full items-center justify-center p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-all">
            <FiChevronLeft size={18} className={`transition-transform ${!sidebarOpen && 'rotate-180'}`} />
          </button>
        </div>
      </motion.aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white/95 backdrop-blur-xl border-b border-gray-200 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30">
          <button onClick={() => setMobileOpen(true)} className="lg:hidden text-gray-600 p-2">
            <FiMenu size={22} />
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-3">
            <button className="relative p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-all">
              <FiBell size={18} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-orange-500 rounded-full" />
            </button>
            <div className="flex items-center gap-3 pl-3 border-l border-gray-200">
              <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                <FiUser size={14} className="text-orange-600" />
              </div>
              <div className="hidden sm:block">
                <p className="text-sm text-gray-900 font-semibold leading-tight">{user?.full_name || 'Admin'}</p>
                <p className="text-xs text-gray-500">{user?.email || 'Morocco@gmail.com'}</p>
              </div>
            </div>
            <button onClick={handleLogout}
              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all" title="Logout">
              <FiLogOut size={18} />
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
