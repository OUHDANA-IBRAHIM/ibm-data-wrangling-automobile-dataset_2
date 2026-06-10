import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { format } from 'date-fns'
import {
  FaSearch, FaCalendarAlt, FaUser, FaFolder, FaTags,
  FaArrowRight, FaTimes, FaClock, FaEye, FaComment,
  FaChevronLeft, FaChevronRight, FaNewspaper,
} from 'react-icons/fa'
import { blogAPI } from '../services/api'
import { useScrollAnimation, fadeInUp, staggerContainer, scaleUp } from '../hooks/useScrollAnimation'
import { usePageContent } from '../hooks/usePageContent'
import { getImageUrl, truncateText } from '../utils/helpers'

const POSTS_PER_PAGE = 6

function BlogCard({ post }) {
  const { ref, controls } = useScrollAnimation()
  return (
    <motion.article
      ref={ref}
      variants={scaleUp}
      initial="hidden"
      animate={controls}
      className="luxury-card overflow-hidden group"
    >
      <Link to={`/blog/${post.slug}`} className="block">
        <div className="relative aspect-[16/10] overflow-hidden">
          <img
            src={post.cover_image || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&q=80'}
            alt={post.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-transparent to-transparent" />
          <div className="absolute top-4 left-4">
            <span className="text-xs uppercase tracking-wider bg-gold-500 text-dark-950 px-3 py-1.5 rounded-full font-semibold">
              {post.category?.name || post.category || (post.tags?.[0] || t('blog.general'))}
            </span>
          </div>
          {post.is_published === false && (
            <div className="absolute top-4 right-4">
              <span className="text-xs bg-gray-500/20 text-gray-400 border border-gray-500/30 px-3 py-1.5 rounded-full font-semibold backdrop-blur-sm">
                {t('blog.draft')}
              </span>
            </div>
          )}
        </div>
      </Link>
      <div className="p-6">
        <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
          <span className="flex items-center gap-1.5">
            <FaCalendarAlt className="w-3 h-3" />
            {format(new Date(post.published_at), 'MMM dd, yyyy')}
          </span>
          <span className="flex items-center gap-1.5">
            <FaClock className="w-3 h-3" />
            {t('blog.read_time', { minutes: 5 })}
          </span>
        </div>
        <Link to={`/blog/${post.slug}`}>
          <h3 className="text-xl font-playfair font-bold text-white mb-3 group-hover:text-gold-400 transition-colors duration-300 line-clamp-2">
            {post.title}
          </h3>
        </Link>
        <p className="text-gray-400 text-sm leading-relaxed mb-4 line-clamp-2">
          {post.excerpt}
        </p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full overflow-hidden bg-dark-700 flex items-center justify-center">
              <FaUser className="w-4 h-4 text-gray-500" />
            </div>
            <span className="text-xs text-gray-400">{post.author || 'Admin'}</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span className="flex items-center gap-1"><FaEye className="w-3 h-3" /> {post.view_count}</span>
            <span className="flex items-center gap-1"><FaComment className="w-3 h-3" /> {post.comments?.length || 0}</span>
          </div>
        </div>
      </div>
    </motion.article>
  )
}

function Blog() {
  const { t } = useTranslation()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [categories, setCategories] = useState([])
  const heroRef = useScrollAnimation()
  const content = usePageContent('blog')

  useEffect(() => {
    const loadPosts = async () => {
      try {
        const { data } = await blogAPI.getAll()
        const items = data.items || data || []
        setPosts(items.length ? items : [])
      } catch {
        setPosts([])
      } finally {
        setLoading(false)
      }
    }
    loadPosts()
  }, [])

  const filteredPosts = useMemo(() => {
    let result = [...posts]
    if (activeCategory !== 'all') {
      result = result.filter((p) => (p.category?.slug || p.category) === activeCategory)
    }
    if (searchTerm) {
      const term = searchTerm.toLowerCase()
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(term) ||
          p.excerpt.toLowerCase().includes(term) ||
          p.tags?.some((tag) => tag.toLowerCase().includes(term))
      )
    }
    return result
  }, [posts, activeCategory, searchTerm])

  const totalPages = Math.ceil(filteredPosts.length / POSTS_PER_PAGE)
  const paginatedPosts = filteredPosts.slice(
    (currentPage - 1) * POSTS_PER_PAGE,
    currentPage * POSTS_PER_PAGE
  )

  const recentPosts = posts.slice(0, 3)

  const handleCategoryChange = (slug) => {
    setActiveCategory(slug)
    setCurrentPage(1)
  }

  return (
    <>
      <Helmet>
        <title>{t('blog.title')} | Marrakech Montgolfière</title>
        <meta name="description" content={t('blog.subtitle')} />
      </Helmet>

      {/* Hero */}
      <section className="relative min-h-[50vh] flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-fixed"
          style={{ backgroundImage: `url(${content.hero_bg || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1920&q=80'})` }}
        />
        <div className="absolute inset-0 bg-gradient-dark" />
        <motion.div
          ref={heroRef.ref}
          variants={fadeInUp}
          initial="hidden"
          animate={heroRef.controls}
          className="relative z-10 text-center max-w-4xl px-4"
        >
          <FaNewspaper className="w-10 h-10 text-gold-400 mx-auto mb-6" />
          <h1 className="text-5xl md:text-7xl font-playfair font-bold gold-text mb-6 text-shadow-lg">
            {content.hero_title || t('blog.title')}
          </h1>
          <p className="text-xl text-gray-300 font-light max-w-2xl mx-auto">
            {content.hero_subtitle || t('blog.subtitle')}
          </p>
        </motion.div>
      </section>

      <section className="py-12 md:py-20 px-4 bg-dark-950">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-4 gap-10">

            {/* Main Content */}
            <div className="lg:col-span-3">
              {/* Search Bar */}
              <div className="relative mb-8">
                <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
                <input
                  type="text"
                  placeholder={t('blog.search')}
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1) }}
                  className="input-field pl-12 py-3.5 text-base"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                  >
                    <FaTimes className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Posts Grid */}
              <AnimatePresence mode="wait">
                {loading ? (
                  <div className="grid md:grid-cols-2 gap-6">
                    {[...Array(6)].map((_, i) => (
                      <div key={i} className="luxury-card overflow-hidden animate-pulse">
                        <div className="aspect-[16/10] bg-dark-700" />
                        <div className="p-6 space-y-3">
                          <div className="h-3 bg-dark-700 rounded w-1/3" />
                          <div className="h-5 bg-dark-700 rounded w-3/4" />
                          <div className="h-4 bg-dark-700 rounded w-full" />
                          <div className="h-4 bg-dark-700 rounded w-1/2" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : paginatedPosts.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-20"
                  >
                    <FaSearch className="w-16 h-16 text-gray-600 mx-auto mb-6" />
                    <h3 className="text-2xl font-playfair font-bold text-white mb-2">{t('blog.no_articles')}</h3>
                    <p className="text-gray-400">{t('blog.try_search')}</p>
                  </motion.div>
                ) : (
                  <motion.div
                    key={activeCategory + searchTerm + currentPage}
                    variants={staggerContainer}
                    initial="hidden"
                    animate="visible"
                    className="grid md:grid-cols-2 gap-6"
                  >
                    {paginatedPosts.map((post) => (
                      <BlogCard key={post.id} post={post} />
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-12">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="w-10 h-10 rounded-full flex items-center justify-center bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                  >
                    <FaChevronLeft className="w-4 h-4" />
                  </button>
                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentPage(i + 1)}
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                        currentPage === i + 1
                          ? 'gold-gradient text-dark-950'
                          : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="w-10 h-10 rounded-full flex items-center justify-center bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                  >
                    <FaChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-8">
              {/* Categories */}
              <div className="luxury-card p-6">
                <h3 className="text-lg font-playfair font-bold text-white mb-4 flex items-center gap-2">
                  <FaFolder className="w-4 h-4 text-gold-400" />
                  {t('blog.categories')}
                </h3>
                <div className="space-y-1">
                  {categories.map((cat) => (
                    <button
                      key={cat.slug}
                      onClick={() => handleCategoryChange(cat.slug)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-all ${
                        activeCategory === cat.slug
                          ? 'bg-gold-500/10 text-gold-400'
                          : 'text-gray-400 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <span>{cat.name}</span>
                      <span className="text-xs bg-white/5 px-2 py-0.5 rounded-full">{cat.count}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Recent Posts */}
              <div className="luxury-card p-6">
                <h3 className="text-lg font-playfair font-bold text-white mb-4 flex items-center gap-2">
                  <FaClock className="w-4 h-4 text-gold-400" />
                  {t('blog.recent')}
                </h3>
                <div className="space-y-4">
                  {recentPosts.map((post) => (
                    <Link
                      key={post.id}
                      to={`/blog/${post.slug}`}
                      className="flex items-start gap-3 group"
                    >
                      <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0">
                        <img
            src={post.cover_image || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&q=80'}
                          alt={post.title}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm text-white font-medium group-hover:text-gold-400 transition-colors line-clamp-2">
                          {post.title}
                        </h4>
                        <span className="text-xs text-gray-500 mt-1 block">
                          {format(new Date(post.published_at || post.publishedAt), 'MMM dd, yyyy')}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Tags */}
              <div className="luxury-card p-6">
                <h3 className="text-lg font-playfair font-bold text-white mb-4 flex items-center gap-2">
                  <FaTags className="w-4 h-4 text-gold-400" />
                  {t('blog.tags')}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {['marrakech', 'ballooning', 'luxury', 'travel', 'sunrise', 'morocco', 'adventure', 'atlas'].map((tag) => (
                    <button
                      key={tag}
                      onClick={() => { setSearchTerm(tag); setCurrentPage(1) }}
                      className="text-xs px-3 py-1.5 rounded-full bg-white/5 text-gray-400 hover:bg-gold-500/10 hover:text-gold-400 transition-all"
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default Blog
