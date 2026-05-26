import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { useTranslation } from 'react-i18next'
import {
  FaPlay, FaTimes, FaChevronLeft, FaChevronRight,
  FaImage, FaVideo, FaSun, FaMountain, FaTree,
  FaHeart, FaStar, FaInstagram, FaDownload, FaCamera,
} from 'react-icons/fa'
import { galleryAPI } from '../services/api'
import { useScrollAnimation, fadeInUp, staggerContainer, scaleUp } from '../hooks/useScrollAnimation'
import { usePageContent } from '../hooks/usePageContent'
import { getImageUrl } from '../utils/helpers'

const categories = [
  { id: 'all', label: 'All', icon: FaStar },
  { id: 'photos', label: 'Photos', icon: FaImage },
  { id: 'videos', label: 'Videos', icon: FaVideo },
  { id: 'sunrise', label: 'Sunrise', icon: FaSun },
  { id: 'desert', label: 'Desert', icon: FaSun },
  { id: 'atlas', label: 'Atlas Mountains', icon: FaMountain },
  { id: 'couples', label: 'Couples', icon: FaHeart },
]



function GalleryItem({ item, index, onOpen }) {
  const [isLoaded, setIsLoaded] = useState(false)
  const itemRef = useRef(null)

  return (
    <motion.div
      ref={itemRef}
      layout
      variants={scaleUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-50px' }}
      className="group relative overflow-hidden rounded-2xl cursor-pointer break-inside-avoid mb-4"
      onClick={() => onOpen(index)}
    >
      <div className={`relative ${isLoaded ? '' : 'bg-dark-700 animate-pulse'}`}>
        <img
          src={getImageUrl(item.image_url)}
          alt={item.alt_text || item.title}
          className="w-full h-auto object-cover transition-all duration-700 group-hover:scale-110"
          loading="lazy"
          onLoad={() => setIsLoaded(true)}
        />
      </div>

      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500">
        <div className="absolute bottom-0 left-0 right-0 p-5">
          <h3 className="text-white font-semibold text-sm truncate translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
            {item.alt_text || item.title}
          </h3>
          <div className="flex items-center gap-3 mt-2 translate-y-4 group-hover:translate-y-0 transition-transform duration-300 delay-75">
            <span className="text-xs text-gold-400 uppercase tracking-wider">{item.category}</span>
          </div>
        </div>
      </div>

      {/* Category Badge */}
      <div className="absolute top-3 left-3">
        <span className="text-[10px] uppercase tracking-wider bg-dark-950/70 text-gold-400 px-2.5 py-1 rounded-full font-medium backdrop-blur-sm">
          {item.category}
        </span>
      </div>

      {/* Instagram-style Top Right */}
      <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <FaInstagram className="text-white/70 w-4 h-4" />
      </div>
    </motion.div>
  )
}

function Gallery() {
  const { t } = useTranslation()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState('all')
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)
  const [showVideo, setShowVideo] = useState(false)
  const heroRef = useScrollAnimation()
  const content = usePageContent('gallery')

  useEffect(() => {
    const loadGallery = async () => {
      try {
        const { data } = await galleryAPI.getAll()
        setItems(data || [])
      } catch {
        setItems([])
      } finally {
        setLoading(false)
      }
    }
    loadGallery()
  }, [])

  const filtered = activeCategory === 'all'
    ? items
    : items.filter((item) => item.category === activeCategory)

  const openLightbox = useCallback((index) => {
    setLightboxIndex(index)
    setShowVideo(filtered[index]?.type === 'video')
    setLightboxOpen(true)
    document.body.style.overflow = 'hidden'
  }, [filtered])

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false)
    setShowVideo(false)
    document.body.style.overflow = ''
  }, [])

  const navigateLightbox = useCallback((direction) => {
    const newIndex = lightboxIndex + direction
    if (newIndex >= 0 && newIndex < filtered.length) {
      setLightboxIndex(newIndex)
      setShowVideo(filtered[newIndex]?.type === 'video')
    }
  }, [lightboxIndex, filtered])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!lightboxOpen) return
      if (e.key === 'Escape') closeLightbox()
      if (e.key === 'ArrowLeft') navigateLightbox(-1)
      if (e.key === 'ArrowRight') navigateLightbox(1)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [lightboxOpen, closeLightbox, navigateLightbox])

  const currentItem = filtered[lightboxIndex]

  return (
    <>
      <Helmet>
        <title>{t('gallery.title')} | Marrakech Montgolfière</title>
        <meta name="description" content={t('gallery.subtitle')} />
      </Helmet>

      {/* Hero */}
      <section className="relative min-h-[50vh] flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-fixed"
          style={{ backgroundImage: `url(${content.hero_bg || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80'})` }}
        />
        <div className="absolute inset-0 bg-gradient-dark" />
        <motion.div
          ref={heroRef.ref}
          variants={fadeInUp}
          initial="hidden"
          animate={heroRef.controls}
          className="relative z-10 text-center max-w-4xl px-4"
        >
          <FaCamera className="w-10 h-10 text-gold-400 mx-auto mb-6" />
          <h1 className="text-5xl md:text-7xl font-playfair font-bold gold-text mb-6 text-shadow-lg">
            {content.hero_title || t('gallery.title')}
          </h1>
          <p className="text-xl text-gray-300 font-light max-w-2xl mx-auto">
            {content.hero_subtitle || t('gallery.subtitle')}
          </p>
        </motion.div>
      </section>

      {/* Category Filters */}
      <section className="sticky top-20 z-30 bg-dark-950/90 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-300 ${
                  activeCategory === cat.id
                    ? 'gold-gradient text-dark-950 shadow-lg shadow-gold-500/25'
                    : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/5'
                }`}
              >
                <cat.icon className="w-3.5 h-3.5" />
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Masonry Gallery */}
      <section className="py-12 md:py-20 px-4 bg-dark-950">
        <div className="max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            {loading ? (
              <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4">
                {[...Array(12)].map((_, i) => (
                  <div key={i} className="animate-pulse bg-dark-700 rounded-2xl mb-4" style={{ height: `${200 + Math.random() * 300}px` }} />
                ))}
              </div>
            ) : (
              <motion.div
                key={activeCategory}
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4"
              >
                {filtered.map((item, index) => (
                  <GalleryItem
                    key={item.id}
                    item={item}
                    index={index}
                    onOpen={openLightbox}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {!loading && filtered.length === 0 && (
            <div className="text-center py-20">
              <FaImage className="w-16 h-16 text-gray-600 mx-auto mb-6" />
              <h3 className="text-2xl font-playfair font-bold text-white mb-2">No media in this category</h3>
              <p className="text-gray-400">Check back soon for new photos and videos</p>
            </div>
          )}
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxOpen && currentItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/98 flex items-center justify-center"
          >
            {/* Close */}
            <button
              onClick={closeLightbox}
              className="absolute top-6 right-6 text-white/50 hover:text-white z-20 transition-colors"
            >
              <FaTimes className="w-7 h-7" />
            </button>

            {/* Download */}
            <a
              href={getImageUrl(currentItem.image_url)}
              download
              className="absolute top-6 right-20 text-white/50 hover:text-white z-20 transition-colors"
            >
              <FaDownload className="w-6 h-6" />
            </a>

            {/* Counter */}
            <div className="absolute top-6 left-6 text-white/50 text-sm z-20">
              {lightboxIndex + 1} / {filtered.length}
            </div>

            {/* Previous */}
            {lightboxIndex > 0 && (
              <button
                onClick={() => navigateLightbox(-1)}
                className="absolute left-4 md:left-8 text-white/50 hover:text-white z-20 transition-colors"
              >
                <FaChevronLeft className="w-8 h-8 md:w-10 md:h-10" />
              </button>
            )}

            {/* Next */}
            {lightboxIndex < filtered.length - 1 && (
              <button
                onClick={() => navigateLightbox(1)}
                className="absolute right-4 md:right-8 text-white/50 hover:text-white z-20 transition-colors"
              >
                <FaChevronRight className="w-8 h-8 md:w-10 md:h-10" />
              </button>
            )}

            {/* Image / Video */}
            <motion.div
              key={lightboxIndex}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="max-w-[95vw] max-h-[90vh] flex items-center justify-center"
            >
              <img
                src={getImageUrl(currentItem.image_url)}
                alt={currentItem.alt_text || currentItem.title}
                className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl"
              />
            </motion.div>

            {/* Caption */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute bottom-6 left-1/2 -translate-x-1/2 text-center z-20"
            >
              <h3 className="text-white font-semibold text-lg">{currentItem.alt_text || currentItem.title}</h3>
              <span className="text-gold-400 text-sm uppercase tracking-wider">{currentItem.category}</span>
            </motion.div>

            {/* Thumbnail Strip */}
            <div className="absolute bottom-24 left-1/2 -translate-x-1/2 flex gap-1.5 z-20 max-w-[90vw] overflow-x-auto pb-2">
              {filtered.map((item, i) => (
                <button
                  key={item.id}
                  onClick={() => { setLightboxIndex(i); setShowVideo(false) }}
                  className={`flex-shrink-0 w-12 h-12 md:w-16 md:h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                    i === lightboxIndex ? 'border-gold-400 opacity-100' : 'border-transparent opacity-50 hover:opacity-80'
                  }`}
                >
                  <img
          src={getImageUrl(item.image_url)}
                    alt=""
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default Gallery
