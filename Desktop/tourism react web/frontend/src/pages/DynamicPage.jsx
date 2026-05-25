import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { Link, useParams } from 'react-router-dom'
import { FaArrowLeft } from 'react-icons/fa'
import api from '../services/api'
import { useScrollAnimation, fadeInUp } from '../hooks/useScrollAnimation'
import NotFound from './NotFound'

function DynamicPage() {
  const { slug } = useParams()
  const [page, setPage] = useState(null)
  const [loading, setLoading] = useState(true)
  const [coverImage, setCoverImage] = useState('')
  const heroRef = useScrollAnimation()

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const { data } = await api.get(`/pages/public`)
        const publicPages = Array.isArray(data) ? data : []
        const matched = publicPages.find(p => p.slug === slug)
        if (matched) {
          setPage(matched)
          try {
            const { data: settings } = await api.get('/settings/public')
            if (settings?.[`page_cover_${slug}`]) setCoverImage(settings[`page_cover_${slug}`])
          } catch { }
        } else {
          try {
            const { data } = await api.get(`/pages/${slug}`)
            if (data.is_published) {
              setPage(data)
              try {
                const { data: settings } = await api.get('/settings/public')
                if (settings?.[`page_cover_${slug}`]) setCoverImage(settings[`page_cover_${slug}`])
              } catch { }
            } else {
              setPage(null)
            }
          } catch {
            setPage(null)
          }
        }
      } catch {
        setPage(null)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [slug])

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gold-500/30 border-t-gold-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Loading...</p>
        </div>
      </div>
    )
  }

  if (!page) return <NotFound />

  const heroBg = coverImage || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80'

  return (
    <>
      <Helmet>
        <title>{page.meta_title || page.title} | Marrakech Montgolfière</title>
        <meta name="description" content={page.meta_description || ''} />
        <meta property="og:title" content={page.meta_title || page.title} />
        <meta property="og:description" content={page.meta_description || ''} />
        <meta property="og:image" content={heroBg} />
      </Helmet>

      <section className="relative min-h-[50vh] md:min-h-[55vh] flex items-end justify-center overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${heroBg})` }} />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-dark-950/60 to-transparent" />
        <motion.div
          ref={heroRef.ref}
          variants={fadeInUp}
          initial="hidden"
          animate={heroRef.controls}
          className="relative z-10 max-w-5xl mx-auto px-4 pb-12 md:pb-16 w-full"
        >
          <Link to="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-gold-400 transition-colors mb-6 text-sm">
            <FaArrowLeft className="w-3 h-3" />
            Back to Home
          </Link>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-playfair font-bold text-white mb-4 text-shadow-lg">
            {page.title}
          </h1>
        </motion.div>
      </section>

      <section className="py-12 md:py-20 px-4 bg-dark-950">
        <div className="max-w-4xl mx-auto">
          <article
            className="prose prose-invert prose-gold max-w-none prose-headings:font-playfair prose-headings:text-white prose-headings:font-bold prose-p:text-gray-300 prose-p:leading-relaxed prose-a:text-gold-400 prose-blockquote:border-gold-500 prose-blockquote:text-gray-300 prose-blockquote:bg-gold-500/5 prose-blockquote:py-2 prose-blockquote:px-6 prose-blockquote:rounded-r-xl prose-strong:text-white prose-li:text-gray-300 prose-img:rounded-xl prose-img:w-full"
            dangerouslySetInnerHTML={{ __html: page.content }}
          />
          <div className="mt-12 pt-8 border-t border-white/5 text-center">
            <Link to="/" className="btn-primary inline-flex items-center gap-2">
              <FaArrowLeft className="w-3 h-3" /> Back to Home
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}

export default DynamicPage