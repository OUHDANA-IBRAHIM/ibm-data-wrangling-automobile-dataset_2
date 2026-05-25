import { motion } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FaHome, FaCompass, FaArrowLeft } from 'react-icons/fa'

function NotFound() {
  const { t } = useTranslation()

  return (
    <>
      <Helmet>
        <title>404 - Page Not Found | Marrakech Montgolfière</title>
      </Helmet>

      <div className="min-h-screen bg-dark-950 flex items-center justify-center px-4 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-gold-500 blur-[200px]" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-desert-500 blur-[200px]" />
        </div>

        <div className="relative z-10 text-center max-w-2xl mx-auto">
          {/* Balloon Illustration */}
          <motion.div
            initial={{ y: -60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="mb-8"
          >
            <motion.div
              animate={{ y: [0, -15, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="relative inline-block"
            >
              {/* Balloon */}
              <svg
                width="200"
                height="240"
                viewBox="0 0 200 240"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="mx-auto"
              >
                <defs>
                  <linearGradient id="balloonGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#D4A843" />
                    <stop offset="50%" stopColor="#F1D35C" />
                    <stop offset="100%" stopColor="#B8922E" />
                  </linearGradient>
                  <linearGradient id="basketGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8B6E1F" />
                    <stop offset="100%" stopColor="#5E4A14" />
                  </linearGradient>
                </defs>
                {/* Balloon envelope */}
                <path
                  d="M100 10C55 10 20 55 20 100C20 145 55 180 100 180C145 180 180 145 180 100C180 55 145 10 100 10Z"
                  fill="url(#balloonGrad)"
                  opacity="0.9"
                />
                {/* Highlight */}
                <ellipse cx="80" cy="70" rx="25" ry="35" fill="white" opacity="0.15" />
                {/* Ropes */}
                <line x1="80" y1="178" x2="70" y2="210" stroke="#8B6E1F" strokeWidth="2" />
                <line x1="120" y1="178" x2="130" y2="210" stroke="#8B6E1F" strokeWidth="2" />
                <line x1="100" y1="178" x2="100" y2="210" stroke="#8B6E1F" strokeWidth="2" />
                {/* Basket */}
                <rect x="60" y="210" width="80" height="25" rx="4" fill="url(#basketGrad)" />
                <line x1="60" y1="215" x2="140" y2="215" stroke="#D4A843" strokeWidth="0.5" opacity="0.5" />
                <line x1="60" y1="225" x2="140" y2="225" stroke="#D4A843" strokeWidth="0.5" opacity="0.5" />
              </svg>
            </motion.div>
          </motion.div>

          {/* 404 Number */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 150 }}
          >
            <h1 className="text-8xl md:text-9xl font-playfair font-bold gold-text mb-4">
              404
            </h1>
          </motion.div>

          {/* Message */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <h2 className="text-2xl md:text-3xl font-playfair font-bold text-white mb-4">
              Page Not Found
            </h2>
            <p className="text-gray-400 text-lg max-w-md mx-auto mb-2">
              Looks like this balloon has drifted off course.
            </p>
            <p className="text-gray-500 text-sm mb-10">
              The page you are looking for does not exist or has been moved to a different altitude.
            </p>
          </motion.div>

          {/* Actions */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link
              to="/"
              className="btn-primary inline-flex items-center justify-center gap-2 text-base px-8 py-3.5"
            >
              <FaHome className="w-4 h-4" />
              {t('common.backToHome')}
            </Link>
            <Link
              to="/packages"
              className="btn-secondary inline-flex items-center justify-center gap-2 text-base px-8 py-3.5"
            >
              <FaCompass className="w-4 h-4" />
              Explore Packages
            </Link>
          </motion.div>

          {/* Quick Links */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="mt-16"
          >
            <p className="text-gray-500 text-sm mb-4">Popular destinations</p>
            <div className="flex flex-wrap justify-center gap-3">
              {[
                { label: 'About Us', to: '/about' },
                { label: 'Gallery', to: '/gallery' },
                { label: 'Blog', to: '/blog' },
                { label: 'Contact', to: '/contact' },
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="text-xs px-4 py-2 rounded-full bg-white/5 text-gray-400 hover:bg-gold-500/10 hover:text-gold-400 transition-all border border-white/5"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </>
  )
}

export default NotFound
