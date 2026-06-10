import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { HiMenu, HiX } from 'react-icons/hi'
import { FiChevronDown } from 'react-icons/fi'
import api from '../../services/api'
import { useSettings } from '../../context/SettingsContext'

function Navbar() {
  const { t } = useTranslation()
  const { settings } = useSettings()
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [openDropdown, setOpenDropdown] = useState(null)
  const [customPages, setCustomPages] = useState([])
  const [navbarPackages, setNavbarPackages] = useState([])
  const location = useLocation()

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => { setIsOpen(false) }, [location])

  useEffect(() => {
    api.get('/pages/public').then(({ data }) => {
      const pages = Array.isArray(data) ? data : []
      setCustomPages(pages.filter(p => p.is_published || p.published))
    }).catch(() => {})
    api.get('/packages', { params: { page_size: 50 } }).then(({ data }) => {
      const items = data.items || data || []
      setNavbarPackages(Array.isArray(items) ? items : [])
    }).catch(() => {})
  }, [])

  const packagesDropdown = [{ to: '/packages', label: 'All Packages' }]
  if (navbarPackages.length > 0) {
    navbarPackages.forEach(pkg => {
      packagesDropdown.push({ to: `/packages/${pkg.slug}`, label: pkg.title })
    })
  }

  const navLinks = [
    { to: '/', label: t('nav.home') },
    { to: '/about', label: t('nav.about') },
    { label: t('nav.packages'), dropdown: packagesDropdown },
    { to: '/gallery', label: t('nav.gallery') },
    { to: '/blog', label: t('nav.blog') },
    { to: '/contact', label: t('nav.contact') },
  ]

  if (customPages.length > 0) {
    navLinks.push({
      label: 'More',
      dropdown: customPages.map(p => ({ to: `/${p.slug}`, label: p.title })),
    })
  }

  const linkClass = "text-xs uppercase tracking-[0.15em] font-semibold transition-colors duration-300 py-2"
  const linkActive = "text-gray-900"
  const linkDefault = "text-gray-600 hover:text-gray-900"

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-xl border-b border-gray-100 py-3 shadow-sm'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            {settings.site_logo ? (
              <img src={settings.site_logo} alt={settings.site_name || 'Logo'} className="h-9 w-auto max-w-[120px] object-contain" />
            ) : (
              <>
                <div className="w-9 h-9 rounded-full bg-orange-500 flex items-center justify-center shadow-md">
                  <span className="text-white font-bold text-sm">MM</span>
                </div>
                <div className="hidden sm:block">
                  <span className="text-base font-display font-bold text-gray-900">Marrakech</span>
                  <span className="text-base font-display font-light text-gray-500 ml-1.5">Montgolfière</span>
                </div>
              </>
            )}
          </Link>

          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) =>
              link.dropdown ? (
                <div key={link.label} className="relative"
                  onMouseEnter={() => setOpenDropdown(link.label)}
                  onMouseLeave={() => setOpenDropdown(null)}>
                  <button className={`flex items-center gap-1.5 ${linkClass} ${linkDefault}`}>
                    {link.label}
                    <FiChevronDown className={`w-3 h-3 transition-transform duration-300 ${openDropdown === link.label ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence>
                    {openDropdown === link.label && (
                      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
                        transition={{ duration: 0.2 }}
                        className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-56 bg-white/95 backdrop-blur-xl rounded-2xl border border-gray-200 shadow-xl py-2">
                        {link.dropdown.map((item, i) => (
                          <Link key={item.to} to={item.to}
                            className={`block px-5 py-2.5 text-xs uppercase tracking-[0.1em] text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-all ${i === 0 ? 'text-orange-500 font-semibold' : ''}`}>
                            {item.label}
                          </Link>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link key={link.to} to={link.to}
                  className={`${linkClass} ${location.pathname === link.to ? linkActive : linkDefault}`}>
                  {link.label}
                </Link>
              )
            )}

            <Link to="/booking" className="bg-orange-500 hover:bg-orange-600 text-white text-xs font-semibold uppercase tracking-wider px-7 py-3 rounded-full transition-all shadow-lg shadow-orange-500/20 hover:shadow-xl hover:shadow-orange-500/30 hover:scale-105">
              {t('nav.book')}
            </Link>
          </div>

          <button onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden text-gray-700 p-2 hover:text-orange-500 transition-colors">
            {isOpen ? <HiX className="w-5 h-5" /> : <HiMenu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:hidden border-t border-gray-200 bg-white/98 backdrop-blur-xl">
            <div className="px-6 py-6 space-y-1">
              {navLinks.map((link) =>
                link.dropdown ? (
                  <div key={link.label} className="space-y-0.5">
                    <div className="text-xs uppercase tracking-[0.15em] text-orange-500 font-semibold px-3 py-2">{link.label}</div>
                    {link.dropdown.map((item) => (
                      <Link key={item.to} to={item.to}
                        className="block px-6 py-2 text-sm text-gray-600 hover:text-gray-900 transition-colors">
                        {item.label}
                      </Link>
                    ))}
                  </div>
                ) : (
                  <Link key={link.to} to={link.to}
                    className={`block px-3 py-2.5 text-xs uppercase tracking-[0.15em] transition-colors ${location.pathname === link.to ? 'text-orange-500 font-semibold' : 'text-gray-600 hover:text-gray-900'}`}>
                    {link.label}
                  </Link>
                )
              )}
              <div className="px-3 pt-6 border-t border-gray-200 mt-6">
                <Link to="/booking" className="bg-orange-500 text-white text-xs font-medium uppercase tracking-wider block text-center py-3 rounded-full">
                  {t('nav.book')}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}

export default Navbar
