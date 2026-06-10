import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { FiArrowRight, FiStar } from 'react-icons/fi'

const HeroSection = ({ content = {} }) => {
  const { t } = useTranslation()
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 200)
    return () => clearTimeout(timer)
  }, [])

  return (
    <section className="relative h-screen w-full overflow-hidden">
      <div className="absolute inset-0 z-0">
        {loaded && (
          <div className="w-full h-full bg-cover bg-center"
            style={{ backgroundImage: `url(${content.hero_bg || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80'})` }} />
        )}
        {!loaded && <div className="w-full h-full bg-gray-100" />}
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/30 z-10" />
      </div>

      <div className="relative z-20 flex flex-col items-center justify-center h-full px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.7 }}
          className="mb-6"
        >
          <span className="inline-flex items-center gap-2 px-5 py-2 text-xs uppercase tracking-[0.25em] text-white/90 border border-white/20 rounded-full bg-white/10 backdrop-blur-sm font-medium">
            <FiStar className="w-3 h-3 text-orange-400" />
            {content.hero_location || t('hero.location')}
          </span>
          <motion.h1
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.7 }}
            className="mt-8 text-4xl md:text-6xl lg:text-7xl font-playfair font-semibold text-white leading-tight max-w-4xl mx-auto"
          >
            {content.hero_title || t('hero.title')}
          </motion.h1>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.8 }}
          className="mt-6 text-lg sm:text-xl md:text-2xl text-white/90 max-w-2xl mx-auto font-light leading-relaxed drop-shadow-md"
        >
          {content.hero_subtitle || t('hero.subtitle')}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.8 }}
          className="mt-10 flex flex-col sm:flex-row items-center gap-4"
        >
          <Link to="/booking" className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-10 py-4 rounded-full text-sm uppercase tracking-wider shadow-2xl shadow-orange-500/40 hover:shadow-orange-500/60 transition-all hover:scale-105">
            {content.hero_cta || t('hero.cta')}
            <FiArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/packages" className="inline-flex items-center gap-2 border-2 border-white/60 text-white font-semibold px-10 py-4 rounded-full text-sm uppercase tracking-wider hover:bg-white/10 hover:border-white transition-all hover:scale-105 backdrop-blur-sm">
            {t('hero.viewPackages')}
          </Link>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 0.8 }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 text-white/50 text-xs uppercase tracking-[0.3em]"
      >
        {t('hero.scroll')}
      </motion.div>
    </section>
  )
}

export default HeroSection
