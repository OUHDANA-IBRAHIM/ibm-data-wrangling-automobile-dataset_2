import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  FaSearch, FaClock, FaUser, FaWineGlassAlt, FaCamera,
  FaShieldAlt, FaStar, FaArrowRight, FaFilter,
  FaTimes, FaCheck, FaChevronDown, FaTags,
} from 'react-icons/fa'
import { packagesAPI } from '../services/api'
import { useScrollAnimation, fadeInUp, staggerContainer, scaleUp } from '../hooks/useScrollAnimation'
import { usePageContent } from '../hooks/usePageContent'
import { getImageUrl, formatPrice } from '../utils/helpers'

const categories = [
  { id: 'all', label: 'All Packages', icon: FaTags },
  { id: 'classic', label: 'Classic Flights', icon: FaStar },
  { id: 'premium', label: 'Premium', icon: FaWineGlassAlt },
  { id: 'romantic', label: 'Romantic', icon: FaStar },
  { id: 'adventure', label: 'Adventure', icon: FaCamera },
]

const sortOptions = [
  { value: 'default', label: 'Default' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'duration', label: 'Duration' },
]

function PackageCard({ pkg, index }) {
  const { t } = useTranslation()
  const { ref, controls } = useScrollAnimation()
  const features = Array.isArray(pkg.features) ? pkg.features : []

  return (
    <motion.div
      ref={ref}
      variants={scaleUp}
      initial="hidden"
      animate={controls}
      layout
      className="luxury-card overflow-hidden group"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={getImageUrl(pkg.images?.[0]?.image_url || pkg.image)}
          alt={pkg.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-transparent to-transparent" />
        {pkg.is_featured && (
          <div className="absolute top-3 left-3 bg-gold-500 text-dark-950 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
            <FaStar className="w-3 h-3" />
            Featured
          </div>
        )}
        <div className="absolute bottom-3 left-3 right-3">
          <div className="flex items-center gap-4 text-white/80 text-xs">
            <span className="flex items-center gap-1"><FaClock className="w-3 h-3" /> {pkg.duration}</span>
            <span className="flex items-center gap-1"><FaUser className="w-3 h-3" /> {pkg.max_participants ? `Up to ${pkg.max_participants} guests` : 'Limited guests'}</span>
          </div>
        </div>
      </div>
      <div className="p-6">
        <h3 className="text-xl font-playfair font-bold text-white mb-2 group-hover:text-gold-400 transition-colors">
          {pkg.title}
        </h3>
        <p className="text-gray-400 text-sm mb-4 line-clamp-2">{pkg.description}</p>
        <div className="space-y-2 mb-6">
          {features.slice(0, 4).map((feature, i) => (
            <div key={i} className="flex items-center gap-2 text-sm text-gray-400">
              <FaCheck className="w-3 h-3 text-gold-400 flex-shrink-0" />
              <span>{typeof feature === 'string' ? feature : feature.feature}</span>
            </div>
          ))}
          {features.length > 4 && (
            <span className="text-xs text-gold-500">+{features.length - 4} more</span>
          )}
        </div>
        <div className="flex items-center justify-between">
          <div>
            <span className="text-gray-500 text-xs uppercase tracking-wider">{t('packages.from')}</span>
            <div className="text-2xl font-playfair font-bold gold-text">{formatPrice(pkg.price)}</div>
          </div>
          <Link to={`/packages/${pkg.slug}`} className="btn-primary text-sm px-6 py-2.5 inline-flex items-center gap-2">
            Book Now
            <FaArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </motion.div>
  )
}

function Packages() {
  const { t } = useTranslation()
  const [packages, setPackages] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [sortBy, setSortBy] = useState('default')
  const [showFilters, setShowFilters] = useState(false)
  const [priceRange, setPriceRange] = useState([0, 10000])
  const heroRef = useScrollAnimation()
  const content = usePageContent('packages')

  useEffect(() => {
    const loadPackages = async () => {
      try {
        const { data } = await packagesAPI.getAll()
        setPackages(data.items?.length ? data.items : [])
      } catch {
        setPackages([])
      } finally {
        setLoading(false)
      }
    }
    loadPackages()
  }, [])

  const filteredPackages = useMemo(() => {
    let result = [...packages]

    if (activeCategory !== 'all') {
      result = result.filter((p) => (p.category || p.slug?.split('-')[0]) === activeCategory)
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(term) ||
          p.description.toLowerCase().includes(term) ||
          (Array.isArray(p.features) ? p.features : []).some((f) => (typeof f === 'string' ? f : f.feature).toLowerCase().includes(term))
      )
    }

    result = result.filter((p) => p.price >= priceRange[0] && p.price <= priceRange[1])

    switch (sortBy) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price)
        break
      case 'price-desc':
        result.sort((a, b) => b.price - a.price)
        break
      case 'duration':
        result.sort((a, b) => {
          const getMinutes = (d) => parseInt(d) || 0
          return getMinutes(a.duration) - getMinutes(b.duration)
        })
        break
    }
    return result
  }, [packages, activeCategory, searchTerm, sortBy, priceRange])

  return (
    <>
      <Helmet>
        <title>{t('packages.title')} | Marrakech Montgolfière</title>
        <meta name="description" content={t('packages.subtitle')} />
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
          <span className="text-gold-400 uppercase tracking-[0.2em] text-sm font-medium">Experiences</span>
          <h1 className="text-5xl md:text-7xl font-playfair font-bold gold-text mb-6 text-shadow-lg">
            {content.hero_title || t('packages.title')}
          </h1>
          <p className="text-xl text-gray-300 font-light max-w-2xl mx-auto">
            {content.hero_subtitle || t('packages.subtitle')}
          </p>
        </motion.div>
      </section>

      {/* Filter/Search Bar */}
      <section className="sticky top-20 z-30 bg-dark-950/90 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            {/* Category Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto w-full lg:w-auto pb-2 lg:pb-0 scrollbar-none">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-300 ${
                    activeCategory === cat.id
                      ? 'gold-gradient text-dark-950'
                      : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <cat.icon className="w-3.5 h-3.5" />
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Search & Sort */}
            <div className="flex items-center gap-3 w-full lg:w-auto">
              <div className="relative flex-1 lg:w-64">
                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
                <input
                  type="text"
                  placeholder={t('common.search')}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-field pl-10 py-2 text-sm"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                  >
                    <FaTimes className="w-3 h-3" />
                  </button>
                )}
              </div>
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="input-field py-2 pr-8 text-sm appearance-none cursor-pointer min-w-[140px]"
                >
                  {sortOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
                <FaChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 w-3 h-3 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Packages Grid */}
      <section className="py-12 md:py-20 px-4 bg-dark-950">
        <div className="max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            {loading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="luxury-card overflow-hidden animate-pulse">
                    <div className="aspect-[4/3] bg-dark-700" />
                    <div className="p-6 space-y-3">
                      <div className="h-5 bg-dark-700 rounded w-3/4" />
                      <div className="h-4 bg-dark-700 rounded w-full" />
                      <div className="h-4 bg-dark-700 rounded w-1/2" />
                      <div className="h-8 bg-dark-700 rounded w-1/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredPackages.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20"
              >
                <FaSearch className="w-16 h-16 text-gray-600 mx-auto mb-6" />
                <h3 className="text-2xl font-playfair font-bold text-white mb-2">No Packages Found</h3>
                <p className="text-gray-400">Try adjusting your filters or search term</p>
                <button
                  onClick={() => { setSearchTerm(''); setActiveCategory('all'); setPriceRange([0, 10000]) }}
                  className="btn-secondary mt-6"
                >
                  Clear Filters
                </button>
              </motion.div>
            ) : (
              <motion.div
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
                className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              >
                {filteredPackages.map((pkg, index) => (
                  <PackageCard key={pkg.id} pkg={pkg} index={index} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </>
  )
}

export default Packages
