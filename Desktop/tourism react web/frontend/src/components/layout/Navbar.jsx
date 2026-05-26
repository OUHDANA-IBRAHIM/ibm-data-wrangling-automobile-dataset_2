import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { HiMenu, HiX } from 'react-icons/hi'
import { FiChevronDown, FiGlobe } from 'react-icons/fi'
import api from '../../services/api'
import { useSettings } from '../../context/SettingsContext'

const languages = [
  { code: 'en', label: 'English', dir: 'ltr' },
  { code: 'fr', label: 'Français', dir: 'ltr' },
  { code: 'ar', label: 'العربية', dir: 'rtl' },
]

function Navbar() {
  const { t, i18n } = useTranslation()
  const { settings } = useSettings()
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState(null)
  const [customPages, setCustomPages] = useState([])
  const location = useLocation()
  const isRTL = i18n.language === 'ar'

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr'
    document.documentElement.lang = i18n.language
  }, [i18n.language, isRTL])

  useEffect(() => { setIsOpen(false) }, [location])

  useEffect(() => {
    api.get('/pages/public').then(({ data }) => {
      const pages = Array.isArray(data) ? data : []
      setCustomPages(pages.filter(p => p.is_published || p.published))
    }).catch(() => {})
  }, [])

  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang)
    setLangOpen(false)
  }

  const navLinks = [
    { to: '/', label: t('nav.home') },
    { to: '/about', label: t('nav.about') },
    {
      label: t('nav.packages'),
      dropdown: [
        { to: '/packages', label: 'All Packages' },
        { to: '/packages/classic-30min', label: t('packages.classic30') },
        { to: '/packages/classic-60min', label: t('packages.classic60') },
        { to: '/packages/combined-adventure', label: t('packages.combined') },
        { to: '/packages/vip-balloon', label: t('packages.vip') },
        { to: '/packages/royal-experience', label: t('packages.royal') },
        { to: '/packages/romantic-flight', label: t('packages.romantic') },
      ],
    },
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

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-700 ${
        scrolled
          ? 'bg-[#0A0A0A]/90 backdrop-blur-xl border-b border-[#222]/50 py-3'
          : 'bg-transparent py-6'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 rtl:space-x-reverse group">
            {settings.site_logo ? (
              <img src={settings.site_logo} alt={settings.site_name || 'Logo'} className="h-9 w-auto max-w-[120px] object-contain" />
            ) : (
              <>
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#C86733] to-[#E07A3C] flex items-center justify-center shadow-lg shadow-[#C86733]/20 group-hover:shadow-[#C86733]/40 transition-all duration-500">
                  <span className="text-white font-bold text-sm tracking-tight">MM</span>
                </div>
                <div className="hidden sm:block">
                  <span className="text-base font-display font-bold text-[#FAF5EF] tracking-tight">Marrakech</span>
                  <span className="text-base font-display font-light text-[#B0A8A0] ml-1.5">Montgolfière</span>
                </div>
              </>
            )}
          </Link>

          <div className="hidden lg:flex items-center gap-8 rtl:space-x-reverse">
              {navLinks.map((link) =>
                link.dropdown ? (
                  <div
                    key={link.label}
                    className="relative"
                    onMouseEnter={() => setOpenDropdown(link.label)}
                    onMouseLeave={() => setOpenDropdown(null)}
                  >
                    <button className="flex items-center gap-1.5 text-xs uppercase tracking-[0.15em] text-[#B0A8A0] hover:text-[#FAF5EF] transition-colors duration-300 py-2">
                      {link.label}
                      <FiChevronDown className={`w-3 h-3 transition-transform duration-300 ${openDropdown === link.label ? 'rotate-180' : ''}`} />
                    </button>
                    <AnimatePresence>
                      {openDropdown === link.label && (
                        <motion.div
                          initial={{ opacity: 0, y: 8, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.96 }}
                          transition={{ duration: 0.2, ease: 'easeOut' }}
                          className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-56 bg-[#111]/95 backdrop-blur-xl rounded-2xl border border-[#222] shadow-2xl py-2"
                        >
                          {link.dropdown.map((item, i) => (
                            <Link
                              key={item.to}
                              to={item.to}
                              className={`block px-5 py-2.5 text-xs uppercase tracking-[0.1em] text-[#B0A8A0] hover:text-[#FAF5EF] hover:bg-white/[0.02] transition-all duration-200 ${i === 0 ? 'text-[#E8D5C4] font-medium' : ''}`}
                            >
                              {item.label}
                            </Link>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`text-xs uppercase tracking-[0.15em] transition-colors duration-300 py-2 ${
                    location.pathname === link.to ? 'text-[#FAF5EF]' : 'text-[#B0A8A0] hover:text-[#FAF5EF]'
                  }`}
                >
                  {link.label}
                </Link>
              )
            )}

            <div className="relative">
              <button
                onClick={() => setLangOpen(!langOpen)}
                className="flex items-center gap-1.5 text-xs uppercase tracking-[0.1em] text-[#B0A8A0] hover:text-[#FAF5EF] transition-colors duration-300"
              >
                <FiGlobe className="w-3.5 h-3.5" />
                <span>{i18n.language}</span>
              </button>
              <AnimatePresence>
                {langOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="absolute top-full right-0 mt-2 w-32 bg-[#111]/95 backdrop-blur-xl rounded-xl border border-[#222] shadow-2xl py-1.5"
                  >
                    {languages.map((lang) => (
                      <button
                        key={lang.code}
                        onClick={() => changeLanguage(lang.code)}
                        className={`w-full px-4 py-2 text-xs text-left transition-colors ${
                          i18n.language === lang.code
                            ? 'text-[#FAF5EF] bg-white/[0.03]'
                            : 'text-[#B0A8A0] hover:text-[#FAF5EF] hover:bg-white/[0.02]'
                        }`}
                      >
                        {lang.label}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link to="/booking" className="btn-luxury text-xs px-6 py-3">
              {t('nav.book')}
            </Link>
          </div>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden text-[#FAF5EF] p-2 hover:text-[#C86733] transition-colors"
          >
            {isOpen ? <HiX className="w-5 h-5" /> : <HiMenu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:hidden border-t border-[#222]/50 bg-[#0A0A0A]/98 backdrop-blur-xl"
          >
            <div className="px-6 py-6 space-y-1">
              {navLinks.map((link) =>
                link.dropdown ? (
                  <div key={link.label} className="space-y-0.5">
                    <div className="text-xs uppercase tracking-[0.15em] text-[#C4A27A] font-medium px-3 py-2">
                      {link.label}
                    </div>
                    {link.dropdown.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        className="block px-6 py-2 text-sm text-[#B0A8A0] hover:text-[#FAF5EF] transition-colors"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                ) : (
                  <Link
                    key={link.to}
                    to={link.to}
                    className={`block px-3 py-2.5 text-xs uppercase tracking-[0.15em] transition-colors ${
                      location.pathname === link.to ? 'text-[#FAF5EF]' : 'text-[#B0A8A0] hover:text-[#FAF5EF]'
                    }`}
                  >
                    {link.label}
                  </Link>
                )
              )}
              <div className="flex gap-2 px-3 pt-6 pb-4 border-t border-[#222]/50 mt-6">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => changeLanguage(lang.code)}
                    className={`px-3 py-1.5 text-xs rounded-full border transition-all ${
                      i18n.language === lang.code
                        ? 'border-[#C86733] text-[#E8D5C4] bg-[#C86733]/10'
                        : 'border-[#333] text-[#605040]'
                    }`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
              <div className="px-3 pt-2">
                <Link to="/booking" className="btn-luxury text-xs block text-center py-3">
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
