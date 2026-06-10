import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { FiMapPin, FiPhone, FiMail, FiClock } from 'react-icons/fi'
import { FaTripadvisor, FaInstagram, FaFacebook, FaYoutube } from 'react-icons/fa'

function Footer() {
  const { t } = useTranslation()

  const quickLinks = [
    { to: '/', label: t('nav.home') },
    { to: '/about', label: t('nav.about') },
    { to: '/packages', label: t('nav.packages') },
    { to: '/gallery', label: t('nav.gallery') },
    { to: '/blog', label: t('nav.blog') },
    { to: '/contact', label: t('nav.contact') },
  ]

  const packages = [
    { to: '/packages/classic-30min', label: t('packages.classic30') },
    { to: '/packages/classic-60min', label: t('packages.classic60') },
    { to: '/packages/vip-balloon', label: t('packages.vip') },
    { to: '/packages/royal-experience', label: t('packages.royal') },
    { to: '/packages/romantic-flight', label: t('packages.romantic') },
  ]

  const socialLinks = [
    { icon: FaInstagram, href: '#', label: 'Instagram' },
    { icon: FaFacebook, href: '#', label: 'Facebook' },
    { icon: FaYoutube, href: '#', label: 'YouTube' },
    { icon: FaTripadvisor, href: '#', label: 'TripAdvisor' },
  ]

  return (
    <footer className="relative bg-[#0A0A0A] border-t border-[#222]/50">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_rgba(200,103,51,0.03)_0%,_transparent_50%)]" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12 lg:gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-2"
          >
            <div className="flex items-center gap-3 rtl:space-x-reverse mb-5">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#C86733] to-[#E07A3C] flex items-center justify-center shadow-lg shadow-[#C86733]/20">
                <span className="text-white font-bold text-sm">MM</span>
              </div>
              <div>
                <span className="text-lg font-display font-bold text-[#FAF5EF]">Marrakech</span>
                <span className="text-lg font-display font-light text-[#B0A8A0] ml-1.5">Montgolfière</span>
              </div>
            </div>
            <p className="text-[#8A8075] text-sm leading-relaxed max-w-md mb-6">
              {t('footer.description')}
            </p>
            <div className="flex gap-4">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full border border-[#222] flex items-center justify-center text-[#605040] hover:text-[#E8D5C4] hover:border-[#D4B896]/20 hover:bg-[#D4B896]/5 transition-all duration-300"
                >
                  <social.icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <h3 className="text-[#FAF5EF] text-xs uppercase tracking-[0.2em] font-medium mb-6">
              {t('footer.quickLinks')}
            </h3>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-[#8A8075] text-sm hover:text-[#E8D5C4] transition-colors duration-300">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <h3 className="text-[#FAF5EF] text-xs uppercase tracking-[0.2em] font-medium mb-6">
              {t('packages.title')}
            </h3>
            <ul className="space-y-3">
              {packages.map((pkg) => (
                <li key={pkg.to}>
                  <Link to={pkg.to} className="text-[#8A8075] text-sm hover:text-[#E8D5C4] transition-colors duration-300">
                    {pkg.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.25 }}
          >
            <h3 className="text-[#FAF5EF] text-xs uppercase tracking-[0.2em] font-medium mb-6">
              {t('footer.legal')}
            </h3>
            <ul className="space-y-3">
              <li><Link to="/privacy-policy" className="text-[#8A8075] text-sm hover:text-[#E8D5C4] transition-colors">{t('footer.privacy')}</Link></li>
              <li><Link to="/terms" className="text-[#8A8075] text-sm hover:text-[#E8D5C4] transition-colors">{t('footer.terms')}</Link></li>
              <li><Link to="/safety" className="text-[#8A8075] text-sm hover:text-[#E8D5C4] transition-colors">{t('footer.safety')}</Link></li>
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            <h3 className="text-[#FAF5EF] text-xs uppercase tracking-[0.2em] font-medium mb-6">
              {t('footer.contact')}
            </h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 rtl:space-x-reverse">
                <FiMapPin className="w-4 h-4 text-[#C4A27A] mt-0.5 shrink-0" />
                <span className="text-[#8A8075] text-sm">Marrakech, Morocco</span>
              </li>
              <li className="flex items-center gap-3 rtl:space-x-reverse">
                <FiPhone className="w-4 h-4 text-[#C4A27A] shrink-0" />
                <span className="text-[#8A8075] text-sm">+212 XXX XXX XXX</span>
              </li>
              <li className="flex items-center gap-3 rtl:space-x-reverse">
                <FiMail className="w-4 h-4 text-[#C4A27A] shrink-0" />
                <span className="text-[#8A8075] text-sm">info@marrakech-montgolfiere.com</span>
              </li>
              <li className="flex items-center gap-3 rtl:space-x-reverse">
                <FiClock className="w-4 h-4 text-[#C4A27A] shrink-0" />
                <span className="text-[#8A8075] text-sm">Daily: 5:00 AM - 12:00 PM</span>
              </li>
            </ul>
          </motion.div>
        </div>
      </div>

      <div className="border-t border-[#222]/50">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-[#4A4238] text-xs">
              &copy; {new Date().getFullYear()} Marrakech Montgolfière. {t('footer.rights')}
            </p>
            <div className="flex gap-6">
              <Link to="/privacy-policy" className="text-[#4A4238] text-xs hover:text-[#8A8075] transition-colors">
                {t('footer.privacy')}
              </Link>
              <Link to="/terms" className="text-[#4A4238] text-xs hover:text-[#8A8075] transition-colors">
                {t('footer.terms')}
              </Link>
              <Link to="/safety" className="text-[#4A4238] text-xs hover:text-[#8A8075] transition-colors">
                {t('footer.safety')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
