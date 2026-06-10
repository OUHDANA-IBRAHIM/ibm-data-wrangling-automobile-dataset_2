import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import WhatsAppButton from '../common/WhatsAppButton'
import CookieConsent from '../common/CookieConsent'
import ScrollToTop from '../common/ScrollToTop'
import { useSettings } from '../../context/SettingsContext'

function Layout() {
  const { settings } = useSettings()

  useEffect(() => {
    const theme = settings.site_theme || 'light'
    document.documentElement.setAttribute('data-theme', theme)

    const headingFont = settings.font_heading || 'Playfair Display'
    const bodyFont = settings.font_body || 'Montserrat'
    document.documentElement.style.setProperty('--font-heading', `'${headingFont}', serif`)
    document.documentElement.style.setProperty('--font-body', `'${bodyFont}', sans-serif`)

    const primaryColor = settings.primary_color || '#F97316'
    document.documentElement.style.setProperty('--color-primary', primaryColor)
    document.documentElement.style.setProperty('--color-primary-light', primaryColor)

    const headingSize = settings.heading_font_size || 'base'
    const bodySize = settings.body_font_size || 'base'
    document.documentElement.style.setProperty('--heading-size-factor',
      headingSize === 'sm' ? '0.85' : headingSize === 'lg' ? '1.15' : headingSize === 'xl' ? '1.3' : '1')
    document.documentElement.style.setProperty('--body-size-factor',
      bodySize === 'sm' ? '0.88' : bodySize === 'lg' ? '1.1' : bodySize === 'xl' ? '1.18' : '1')

    if (theme === 'light') {
      document.body.className = 'bg-white text-gray-900'
    } else if (theme === 'system') {
      const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches
      document.body.className = prefersLight ? 'bg-white text-gray-900' : 'bg-white text-gray-900'
    } else {
      document.body.className = 'bg-white text-gray-900'
    }

    if (settings.site_favicon) {
      let link = document.querySelector("link[rel='icon']")
      if (!link) {
        link = document.createElement('link')
        link.rel = 'icon'
        document.head.appendChild(link)
      }
      link.href = settings.site_favicon
    }

    if (settings.site_name) {
      document.title = settings.site_name
    }

    if (settings.google_site_verification) {
      let meta = document.querySelector('meta[name="google-site-verification"]')
      if (!meta) {
        meta = document.createElement('meta')
        meta.name = 'google-site-verification'
        document.head.appendChild(meta)
      }
      meta.content = settings.google_site_verification
    }
  }, [settings])

  return (
    <div className="min-h-screen flex flex-col">
      <ScrollToTop />
      <Navbar />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppButton />
      <CookieConsent />
    </div>
  )
}

export default Layout
