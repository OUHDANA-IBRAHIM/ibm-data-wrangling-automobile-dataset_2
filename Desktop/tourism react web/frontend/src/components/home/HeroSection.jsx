import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { FiChevronDown, FiStar } from 'react-icons/fi'

const HeroSection = ({ content = {} }) => {
  const { t } = useTranslation()
  const [loaded, setLoaded] = useState(false)
  const [videoError, setVideoError] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 300)
    return () => clearTimeout(timer)
  }, [])

  const scrollToContent = () => {
    window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })
  }

  return (
    <section className="relative h-screen w-full overflow-hidden">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A]/80 via-[#0A0A0A]/40 to-[#0A0A0A] z-10" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A]/60 via-transparent to-[#0A0A0A]/40 z-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/90 via-transparent to-[#0A0A0A]/20 z-10" />
        {loaded && !videoError && (
          <video autoPlay loop muted playsInline className="w-full h-full object-cover" onError={() => setVideoError(true)}>
            <source src="/videos/hero-bg.mp4" type="video/mp4" />
          </video>
        )}
        {(!loaded || videoError) && (
          <div className="w-full h-full bg-cover bg-center" style={{ backgroundImage: `url(${content.hero_bg || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80'})` }} />
        )}
        <div className="absolute inset-0 bg-[#0A0A0A] z-[-1]" />
      </div>

      <div className="absolute inset-0 z-[5]">
        <div className="absolute top-1/3 left-1/4 w-[700px] h-[700px] bg-[#C86733]/[0.04] rounded-full blur-[150px]" />
        <div className="absolute bottom-1/3 right-1/4 w-[500px] h-[500px] bg-[#D4AD4C]/[0.03] rounded-full blur-[120px]" />
      </div>

      <motion.div
        className="relative z-20 flex flex-col items-center justify-center h-full px-6 sm:px-8 lg:px-12 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      >
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="mb-5"
        >
          <span className="inline-flex items-center gap-2 px-5 py-2 text-[10px] uppercase tracking-[0.25em] text-[#E8D5C4] border border-[#D4B896]/20 rounded-full bg-[#D4B896]/5 backdrop-blur-sm">
            <FiStar className="w-3 h-3 text-[#C4A27A]" />
            Marrakech, Morocco
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.9, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-display font-bold leading-[0.95] max-w-6xl mx-auto"
        >
          <span className="text-gradient">{content.hero_title || t('hero.title')}</span>
        </motion.h1>

        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-serif text-[#B0A8A0] mt-4 font-light italic tracking-wide"
        >
          {content.hero_subtitle || t('hero.subtitle')}
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.8 }}
          className="mt-6 text-sm sm:text-base md:text-lg text-[#8A8075] max-w-xl mx-auto leading-relaxed font-light"
        >
          {content.hero_description || t('hero.description')}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="mt-10 flex flex-col sm:flex-row items-center gap-4 sm:gap-5"
        >
          <Link to="/booking" className="btn-luxury text-sm px-10 py-4">
            {content.hero_cta || t('hero.cta')}
          </Link>
          <Link to="/packages" className="btn-outline text-sm px-10 py-4">
            {t('hero.explore')}
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.6, duration: 0.8 }}
          className="mt-16 flex items-center gap-5 text-[#605040]"
        >
          <div className="flex -space-x-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="w-9 h-9 rounded-full border-2 border-[#0A0A0A] bg-[#1A1815] overflow-hidden">
                <div className="w-full h-full bg-gradient-to-br from-[#C86733]/30 to-[#D4AD4C]/20" />
              </div>
            ))}
          </div>
          <span className="text-xs uppercase tracking-[0.15em]">
            <span className="text-[#E8D5C4] font-semibold">5000+</span> Happy Travelers
          </span>
        </motion.div>
      </motion.div>

      <motion.button
        onClick={scrollToContent}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, y: [0, 8, 0] }}
        transition={{ opacity: { delay: 2, duration: 0.5 }, y: { delay: 2, duration: 2, repeat: Infinity } }}
        className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 text-[#605040] hover:text-[#E8D5C4] transition-colors duration-300"
      >
        <span className="text-[9px] uppercase tracking-[0.3em]">Scroll</span>
        <FiChevronDown className="w-4 h-4" />
      </motion.button>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.5, duration: 1 }}
        className="absolute right-8 top-1/2 -translate-y-1/2 z-20 hidden lg:flex flex-col items-center gap-6"
      >
        {['Instagram', 'Facebook', 'Twitter'].map((social) => (
          <a
            key={social}
            href={`https://${social.toLowerCase()}.com`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[8px] uppercase tracking-[0.3em] text-[#605040] hover:text-[#E8D5C4] transition-colors duration-300 -rotate-180"
            style={{ writingMode: 'vertical-rl' }}
          >
            {social}
          </a>
        ))}
      </motion.div>
    </section>
  )
}

export default HeroSection
