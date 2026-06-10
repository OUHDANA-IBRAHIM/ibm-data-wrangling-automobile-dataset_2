import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  FaSearch, FaClock, FaUser, FaStar, FaArrowRight,
  FaTimes, FaCheck, FaChevronDown, FaTags,
} from 'react-icons/fa'
import { packagesAPI } from '../services/api'
import { useScrollAnimation, fadeInUp, staggerContainer } from '../hooks/useScrollAnimation'
import { usePageContent } from '../hooks/usePageContent'
import { getImageUrl, formatPrice } from '../utils/helpers'

const categories = [
  { id: 'all', label: 'All', icon: FaTags },
  { id: 'classic', label: 'Classic', icon: FaStar },
  { id: 'premium', label: 'Premium', icon: FaStar },
  { id: 'romantic', label: 'Romantic', icon: FaStar },
  { id: 'adventure', label: 'Adventure', icon: FaStar },
]

function PackageCard({ pkg, index }) {
  const features = Array.isArray(pkg.features) ? pkg.features : []
  const includes = Array.isArray(pkg.includes) ? pkg.includes : []

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ delay: index * 0.08, duration: 0.5 }}
      layout
      className="bg-white border border-gray-200 rounded-2xl overflow-hidden group hover:shadow-xl hover:shadow-orange-500/5 transition-all duration-300"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={getImageUrl(pkg.images?.[0]?.image_url || pkg.image)}
          alt={pkg.title}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          loading="lazy"
        />
        {pkg.is_featured && (
          <div className="absolute top-3 left-3 bg-orange-500 text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5">
            <FaStar className="w-3 h-3" /> Featured
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent pt-12 pb-3 px-3">
          <div className="flex items-center gap-3 text-white text-xs">
            <span className="flex items-center gap-1"><FaClock className="w-3 h-3" /> {pkg.duration}</span>
            <span className="flex items-center gap-1"><FaUser className="w-3 h-3" /> Up to {pkg.max_participants || '?'} guests</span>
          </div>
        </div>
      </div>
      <div className="p-5">
        <h3 className="text-lg font-display font-bold text-gray-900 mb-2 group-hover:text-orange-500 transition-colors">
          {pkg.title}
        </h3>
        <p className="text-sm text-gray-500 mb-4 line-clamp-2">{pkg.short_description || pkg.description}</p>
        <div className="space-y-1.5 mb-5">
          {(includes.length > 0 ? includes : features).slice(0, 4).map((f, i) => (
            <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
              <FaCheck className="w-3 h-3 text-orange-500 flex-shrink-0" />
              <span>{typeof f === 'string' ? f : f.feature || f}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div>
            <span className="text-xs text-gray-400 uppercase">From</span>
            <div className="text-xl font-display font-bold text-orange-500">{formatPrice(pkg.price)}</div>
          </div>
          <Link to={`/packages/${pkg.slug}`} className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium px-4 py-2.5 rounded-full transition-all shadow-sm shadow-orange-500/20">
            Book Now <FaArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </motion.div>
  )
}

function Packages() {
  const [packages, setPackages] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [sortBy, setSortBy] = useState('default')
  const heroRef = useScrollAnimation()
  const content = usePageContent('packages')

  useEffect(() => {
    packagesAPI.getAll({ page_size: 50 }).then(({ data }) => {
      setPackages(data.items?.length ? data.items : Array.isArray(data) ? data : [])
    }).catch(() => setPackages([])).finally(() => setLoading(false))
  }, [])

  const filtered = useMemo(() => {
    let result = [...packages]
    if (activeCategory !== 'all') {
      result = result.filter(p => (p.category || p.slug?.split('-')[0]) === activeCategory)
    }
    if (searchTerm) {
      const t = searchTerm.toLowerCase()
      result = result.filter(p => p.title?.toLowerCase().includes(t) || p.description?.toLowerCase().includes(t))
    }
    switch (sortBy) {
      case 'price-asc': result.sort((a, b) => a.price - b.price); break
      case 'price-desc': result.sort((a, b) => b.price - a.price); break
    }
    return result
  }, [packages, activeCategory, searchTerm, sortBy])

  return (
    <>
      <Helmet>
        <title>Our Packages | Marrakech Montgolfière</title>
        <meta name="description" content="Choose your perfect hot air balloon experience in Marrakech" />
      </Helmet>

      <section className="relative min-h-[45vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${content.hero_bg || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80'})` }} />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-white" />
        <motion.div ref={heroRef.ref} variants={fadeInUp} initial="hidden" animate={heroRef.controls}
          className="relative z-10 text-center max-w-4xl px-4">
          <span className="text-orange-400 uppercase tracking-[0.2em] text-sm font-semibold">Experiences</span>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold text-white mt-3 mb-4 drop-shadow-lg">
            {content.hero_title || 'Our Premium Packages'}
          </h1>
          <p className="text-lg text-white/80 font-light max-w-xl mx-auto">
            {content.hero_subtitle || 'Choose your perfect adventure above the Red City'}
          </p>
        </motion.div>
      </section>

      <section className="sticky top-16 z-30 bg-white/95 backdrop-blur-xl border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
              {categories.map(cat => (
                <button key={cat.id} onClick={() => setActiveCategory(cat.id)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                    activeCategory === cat.id ? 'bg-orange-500 text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                  <cat.icon className="w-3 h-3" /> {cat.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-56">
                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-3.5 h-3.5" />
                <input type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                  placeholder="Search packages..." className="w-full bg-gray-100 border-0 rounded-full pl-9 pr-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20" />
                {searchTerm && (
                  <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    <FaTimes className="w-3 h-3" />
                  </button>
                )}
              </div>
              <div className="relative">
                <select value={sortBy} onChange={e => setSortBy(e.target.value)}
                  className="appearance-none bg-gray-100 border-0 rounded-full pl-4 pr-8 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-orange-500/20 cursor-pointer">
                  <option value="default">Default</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
                <FaChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-3 h-3 pointer-events-none" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-20 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <AnimatePresence mode="wait">
            {loading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="bg-white border border-gray-200 rounded-2xl overflow-hidden animate-pulse">
                    <div className="aspect-[4/3] bg-gray-200" />
                    <div className="p-5 space-y-3">
                      <div className="h-5 bg-gray-200 rounded w-3/4" />
                      <div className="h-4 bg-gray-200 rounded w-full" />
                      <div className="h-4 bg-gray-200 rounded w-1/2" />
                      <div className="h-8 bg-gray-200 rounded w-1/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
                <FaSearch className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-display font-bold text-gray-900 mb-2">No Packages Found</h3>
                <p className="text-gray-500">Try adjusting your filters or search term</p>
                <button onClick={() => { setSearchTerm(''); setActiveCategory('all') }}
                  className="mt-6 bg-orange-500 text-white px-6 py-2.5 rounded-full text-sm font-medium hover:bg-orange-600 transition-all">
                  Clear Filters
                </button>
              </motion.div>
            ) : (
              <motion.div variants={staggerContainer} initial="hidden" animate="visible"
                className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filtered.map((pkg, i) => <PackageCard key={pkg.id} pkg={pkg} index={i} />)}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    </>
  )
}

export default Packages
