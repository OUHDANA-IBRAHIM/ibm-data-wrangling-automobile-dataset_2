import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import {
  FaClock, FaUser, FaWineGlassAlt, FaCheck, FaArrowRight,
  FaArrowLeft, FaStar, FaShareAlt, FaMapMarkerAlt,
  FaCloudSun, FaCamera, FaShieldAlt, FaQuoteRight,
  FaCalendarAlt, FaChevronLeft, FaChevronRight,
  FaTimes, FaPhone, FaEnvelope, FaWhatsapp,
} from 'react-icons/fa'
import { packagesAPI, reviewsAPI, bookingsAPI } from '../services/api'
import { useScrollAnimation, fadeInUp, fadeInLeft, fadeInRight, staggerContainer, scaleUp } from '../hooks/useScrollAnimation'
import { getImageUrl, formatPrice, whatsappLink } from '../utils/helpers'

function PackageDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { t, i18n } = useTranslation()
  const [pkg, setPkg] = useState(null)
  const [reviews, setReviews] = useState([])
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeImage, setActiveImage] = useState(0)
  const [showLightbox, setShowLightbox] = useState(false)
  const [showBookingForm, setShowBookingForm] = useState(false)
  const [bookingStep, setBookingStep] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const heroRef = useScrollAnimation()
  const bookingRef = useScrollAnimation()

  const { register, handleSubmit, formState: { errors }, reset, watch } = useForm()

  useEffect(() => {
    const loadData = async () => {
      try {
        const { data: pkgData } = await packagesAPI.getBySlug(slug)
        setPkg(pkgData)
        const { data: reviewData } = await reviewsAPI.getAll({ package_id: pkgData.id })
        setReviews(reviewData?.items || reviewData || [])
        const { data: relatedData } = await packagesAPI.getAll({ exclude: pkgData.id, limit: 3 })
        setRelated(relatedData?.items || relatedData || [])
      } catch {
        toast.error(t('packages.notFound'))
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [slug])

  const onSubmitBooking = async (data) => {
    setSubmitting(true)
    try {
      await bookingsAPI.create({ ...data, package_id: pkg.id })
      toast.success(t('booking.success'))
      reset()
      navigate(`/booking/confirm/${pkg.id}`, { state: { booking: data, pkg } })
    } catch {
      toast.error(t('common.error'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleWhatsApp = () => {
    const message = `Hello! I am interested in the "${pkg?.title}" package (${formatPrice(pkg?.price)}). Please send me more information.`
    window.open(whatsappLink('212600000000', message), '_blank')
  }

  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gold-500/30 border-t-gold-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400">{t('common.loading')}</p>
        </div>
      </div>
    )
  }

  if (!pkg) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-3xl font-playfair font-bold text-white mb-4">Package Not Found</h2>
          <p className="text-gray-400 mb-8">The package you are looking for does not exist.</p>
          <Link to="/packages" className="btn-primary">View All Packages</Link>
        </div>
      </div>
    )
  }

  const allImages = pkg.images?.length ? pkg.images : (pkg.cover_image ? [{image_url: pkg.cover_image}] : [])

  return (
    <>
      <Helmet>
        <title>{pkg.title} | Marrakech Montgolfière</title>
        <meta name="description" content={pkg.description} />
        <meta property="og:title" content={pkg.title} />
        <meta property="og:description" content={pkg.description} />
        <meta property="og:image" content={getImageUrl(pkg.images?.[0]?.image_url || pkg.cover_image)} />
      </Helmet>

      {/* Hero */}
      <section className="relative min-h-[60vh] md:min-h-[70vh] flex items-end justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${getImageUrl(pkg.images?.[0]?.image_url || pkg.cover_image)})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-dark-950/50 to-transparent" />
        <motion.div
          ref={heroRef.ref}
          variants={fadeInUp}
          initial="hidden"
          animate={heroRef.controls}
          className="relative z-10 max-w-6xl mx-auto px-4 pb-16 md:pb-24 w-full"
        >
          <Link to="/packages" className="inline-flex items-center gap-2 text-gray-400 hover:text-gold-400 transition-colors mb-6 text-sm">
            <FaArrowLeft className="w-3 h-3" />
            Back to Packages
          </Link>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-playfair font-bold text-white mb-4 text-shadow-lg">
                {pkg.title}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-300">
                <span className="flex items-center gap-2"><FaClock className="text-gold-400" /> {pkg.duration}</span>
                <span className="flex items-center gap-2"><FaUser className="text-gold-400" /> {pkg.max_participants ? `Up to ${pkg.max_participants} guests` : 'Varies'}</span>
                <span className="flex items-center gap-2"><FaStar className="text-gold-400" /> {reviews.length || 0} reviews</span>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <span className="text-gray-400 text-sm uppercase tracking-wider">{t('packages.from')}</span>
                <div className="text-3xl md:text-4xl font-playfair font-bold gold-text">{formatPrice(pkg.sale_price || pkg.price)}</div>
              </div>
              <button onClick={() => setShowBookingForm(true)} className="btn-primary text-lg px-8 py-3.5">
                {t('packages.book')}
              </button>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Quick Nav */}
      <div className="sticky top-20 z-30 bg-dark-900/95 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 overflow-x-auto">
          <div className="flex items-center gap-6 py-3 text-sm whitespace-nowrap">
            {['Overview', 'Itinerary', 'Gallery', 'FAQ', 'Reviews'].map((section) => (
              <button
                key={section}
                onClick={() => scrollToSection(section.toLowerCase())}
                className="text-gray-400 hover:text-gold-400 transition-colors uppercase tracking-wider font-medium"
              >
                {section}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-dark-950">
        <div className="max-w-6xl mx-auto px-4 py-12 md:py-20">
          <div className="grid lg:grid-cols-3 gap-12">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-16">

              {/* Overview */}
              <section id="overview">
                <motion.div variants={fadeInUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                  <span className="text-gold-400 uppercase tracking-[0.2em] text-sm font-medium">Overview</span>
                  <h2 className="section-title mt-2 mb-6">{pkg.title}</h2>
                  <p className="text-gray-400 leading-relaxed text-lg">{pkg.description}</p>
                </motion.div>

                {/* Key Highlights */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-10">
                  {[
                    { icon: FaClock, label: 'Duration', value: pkg.duration },
                    { icon: FaUser, label: 'Capacity', value: pkg.max_participants ? `Up to ${pkg.max_participants} guests` : 'Call for details' },
                    { icon: FaCloudSun, label: 'Experience', value: 'Sunrise Flight' },
                    { icon: FaShieldAlt, label: 'Safety', value: '100% Certified' },
                  ].map((item, i) => (
                    <motion.div
                      key={item.label}
                      variants={scaleUp}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true }}
                      custom={i}
                      className="luxury-card p-4 text-center"
                    >
                      <item.icon className="w-6 h-6 text-gold-400 mx-auto mb-2" />
                      <div className="text-xs text-gray-500 uppercase tracking-wider">{item.label}</div>
                      <div className="text-sm font-semibold text-white mt-1">{item.value}</div>
                    </motion.div>
                  ))}
                </div>

                {/* Included / Excluded */}
                <div className="grid sm:grid-cols-2 gap-6 mt-10">
                  <div className="luxury-card p-6">
                    <h3 className="text-lg font-playfair font-bold text-white mb-4 flex items-center gap-2">
                      <FaCheck className="text-green-400 w-4 h-4" /> Included
                    </h3>
                    <ul className="space-y-2">
                      {(pkg.includes || pkg.included || pkg.features || []).map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-gray-400 text-sm">
                          <FaCheck className="w-3.5 h-3.5 text-green-400 mt-0.5 flex-shrink-0" />
                          {typeof item === 'string' ? item : item.feature || item.item || item}
                        </li>
                      ))}
                    </ul>
                  </div>
                  {pkg.excluded && (
                    <div className="luxury-card p-6">
                      <h3 className="text-lg font-playfair font-bold text-white mb-4 flex items-center gap-2">
                        <FaTimes className="text-red-400 w-4 h-4" /> Not Included
                      </h3>
                      <ul className="space-y-2">
                        {pkg.excluded.map((item, i) => (
                          <li key={i} className="flex items-start gap-2 text-gray-400 text-sm">
                            <FaTimes className="w-3.5 h-3.5 text-red-400 mt-0.5 flex-shrink-0" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </section>

              {/* Itinerary Timeline */}
              <section id="itinerary">
                <motion.div variants={fadeInUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-10">
                  <span className="text-gold-400 uppercase tracking-[0.2em] text-sm font-medium">Schedule</span>
                  <h2 className="section-title mt-2">Your Experience Timeline</h2>
                </motion.div>
                <div className="relative">
                  <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-gold-500/50 via-gold-500/20 to-transparent md:-translate-x-1/2" />
                  {(pkg.itinerary || []).map((step, i) => (
                    <motion.div
                      key={i}
                      variants={i % 2 === 0 ? fadeInLeft : fadeInRight}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true }}
                      className={`relative flex items-start gap-6 mb-8 md:mb-12 ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}
                    >
                      <div className={`flex-1 hidden md:block ${i % 2 === 0 ? 'text-right' : 'text-left'}`}>
                        <h3 className="text-lg font-playfair font-bold text-white">{step.title}</h3>
                        <p className="text-gray-400 text-sm mt-1">{step.description}</p>
                      </div>
                      <div className="relative flex-shrink-0 z-10">
                        <div className="w-8 h-8 rounded-full gold-gradient flex items-center justify-center shadow-lg shadow-gold-500/30">
                          <span className="text-dark-950 font-bold text-xs">{i + 1}</span>
                        </div>
                      </div>
                      <div className="flex-1 md:hidden">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-gold-400 text-sm font-medium">{step.time}</span>
                          <h3 className="text-white font-semibold">{step.title}</h3>
                        </div>
                        <p className="text-gray-400 text-sm">{step.description}</p>
                      </div>
                      <div className="hidden md:block flex-1">
                        <div className={`flex items-center gap-2 ${i % 2 === 0 ? 'justify-end' : ''}`}>
                          <span className="text-gold-400 text-sm font-medium">{step.time}</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>

              {/* Photo Gallery */}
              <section id="gallery">
                <motion.div variants={fadeInUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-10">
                  <span className="text-gold-400 uppercase tracking-[0.2em] text-sm font-medium">Gallery</span>
                  <h2 className="section-title mt-2">Photo Gallery</h2>
                </motion.div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {allImages.slice(0, 6).map((img, i) => (
                    <motion.button
                      key={i}
                      variants={scaleUp}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true }}
                      onClick={() => { setActiveImage(i); setShowLightbox(true) }}
                      className={`relative overflow-hidden rounded-xl group cursor-pointer ${
                        i === 0 ? 'col-span-2 row-span-2' : ''
                      }`}
                    >
                      <img
                        src={typeof img === 'string' ? img : img.image_url}
                        alt={typeof img === 'string' ? `${pkg.title} ${i + 1}` : img.alt_text || `${pkg.title} ${i + 1}`}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-300 flex items-center justify-center">
                        <FaCamera className="text-white/0 group-hover:text-white/80 w-8 h-8 transition-all duration-300" />
                      </div>
                    </motion.button>
                  ))}
                </div>
              </section>

              {/* FAQ */}
              {pkg.faqs && pkg.faqs.length > 0 && (
              <section id="faq">
                <motion.div variants={fadeInUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                  <div className="text-center mb-10">
                    <span className="text-gold-400 uppercase tracking-[0.2em] text-sm font-medium">FAQ</span>
                    <h2 className="section-title mt-2">Frequently Asked Questions</h2>
                  </div>
                  <div className="space-y-3">
                    {pkg.faqs.map((faq, i) => (
                      <FaqItem key={i} faq={{q: faq.question, a: faq.answer}} index={i} />
                    ))}
                  </div>
                </motion.div>
              </section>
              )}

              {/* Reviews */}
              <section id="reviews">
                <motion.div variants={fadeInUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                  <div className="flex items-center justify-between mb-10">
                    <div>
                      <span className="text-gold-400 uppercase tracking-[0.2em] text-sm font-medium">Reviews</span>
                      <h2 className="section-title mt-2">What Our Guests Say</h2>
                    </div>
                    <div className="flex items-center gap-1 text-gold-400">
                      <span className="text-2xl font-bold">{reviews.length > 0 ? (reviews.reduce((a, r) => a + r.rating, 0) / reviews.length).toFixed(1) : '0'}</span>
                      <FaStar className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="space-y-4">
                    {reviews.map((review) => (
                      <div key={review.id} className="luxury-card p-6">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full gold-gradient flex items-center justify-center text-dark-950 font-bold text-sm">
                              {(review.user?.full_name || review.name || 'A').charAt(0)}
                            </div>
                            <div>
                              <h4 className="text-white font-semibold text-sm">{review.user?.full_name || review.name || 'Anonymous'}</h4>
                              <span className="text-gray-500 text-xs">{format(new Date(review.created_at || review.date), 'MMM dd, yyyy')}</span>
                            </div>
                          </div>
                          <div className="flex gap-0.5">
                            {[...Array(5)].map((_, i) => (
                              <FaStar key={i} className={`w-3.5 h-3.5 ${i < review.rating ? 'text-gold-400' : 'text-gray-600'}`} />
                            ))}
                          </div>
                        </div>
                        <p className="text-gray-400 text-sm leading-relaxed">{review.content || review.text}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </section>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="sticky top-36 space-y-6">
                <div className="luxury-card p-6">
                  <div className="text-center mb-6">
                    <span className="text-gray-400 text-sm uppercase tracking-wider">{t('packages.from')}</span>
                    <div className="text-3xl font-playfair font-bold gold-text mt-1">{formatPrice(pkg.sale_price || pkg.price)}</div>
                    <span className="text-gray-500 text-xs">per person</span>
                  </div>
                  <button onClick={() => setShowBookingForm(true)} className="btn-primary w-full mb-3">
                    {t('packages.book')}
                  </button>
                  <button onClick={handleWhatsApp} className="btn-secondary w-full flex items-center justify-center gap-2">
                    <FaWhatsapp className="w-4 h-4" />
                    Book via WhatsApp
                  </button>
                </div>

                <div className="luxury-card p-6">
                  <h3 className="text-white font-semibold mb-4">{t('packages.related')}</h3>
                  <div className="space-y-4">
                    {related.slice(0, 3).map((rpkg) => (
                      <Link
                        key={rpkg.id}
                        to={`/packages/${rpkg.slug}`}
                        className="flex items-center gap-3 group"
                      >
                        <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0">
                          <img
                            src={getImageUrl(rpkg.images?.[0]?.image_url || rpkg.image)}
                            alt={rpkg.title}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm text-white font-medium group-hover:text-gold-400 transition-colors truncate">
                            {rpkg.title}
                          </h4>
                          <span className="text-gold-400 text-xs font-semibold">{formatPrice(rpkg.sale_price || rpkg.price)}</span>
                        </div>
                        <FaArrowRight className="w-3 h-3 text-gray-500 group-hover:text-gold-400 transition-colors flex-shrink-0" />
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Booking Form Modal */}
      <AnimatePresence>
        {showBookingForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setShowBookingForm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-dark-800 border border-white/10 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between p-6 border-b border-white/5">
                <h2 className="text-xl font-playfair font-bold text-white">Book This Package</h2>
                <button onClick={() => setShowBookingForm(false)} className="text-gray-500 hover:text-white transition-colors">
                  <FaTimes className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit(onSubmitBooking)} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">{t('booking.name')}</label>
                  <input {...register('name', { required: true })} className="input-field" placeholder="John Doe" />
                  {errors.name && <span className="text-red-400 text-xs mt-1">Required</span>}
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">{t('booking.email')}</label>
                  <input {...register('email', { required: true, pattern: /^\S+@\S+$/i })} className="input-field" placeholder="john@example.com" />
                  {errors.email && <span className="text-red-400 text-xs mt-1">Valid email required</span>}
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">{t('booking.phone')}</label>
                  <input {...register('phone', { required: true })} className="input-field" placeholder="+212 6XX XXX XXX" />
                  {errors.phone && <span className="text-red-400 text-xs mt-1">Required</span>}
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">{t('booking.notes')}</label>
                  <textarea {...register('notes')} className="input-field" rows={3} placeholder="Any special requests..." />
                </div>
                <button type="submit" disabled={submitting} className="btn-primary w-full">
                  {submitting ? t('common.loading') : t('booking.submit')}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Lightbox */}
      <AnimatePresence>
        {showLightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
            onClick={() => setShowLightbox(false)}
          >
            <button
              onClick={() => setShowLightbox(false)}
              className="absolute top-6 right-6 text-white/60 hover:text-white z-10"
            >
              <FaTimes className="w-6 h-6" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setActiveImage((prev) => (prev > 0 ? prev - 1 : allImages.length - 1)) }}
              className="absolute left-6 text-white/60 hover:text-white z-10"
            >
              <FaChevronLeft className="w-8 h-8" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setActiveImage((prev) => (prev < allImages.length - 1 ? prev + 1 : 0)) }}
              className="absolute right-6 text-white/60 hover:text-white z-10"
            >
              <FaChevronRight className="w-8 h-8" />
            </button>
            <motion.img
              key={activeImage}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              src={allImages[activeImage]}
              alt={`${pkg.title} gallery ${activeImage + 1}`}
              className="max-w-[90vw] max-h-[90vh] object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
              {allImages.map((_, i) => (
                <button
                  key={i}
                  onClick={(e) => { e.stopPropagation(); setActiveImage(i) }}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    i === activeImage ? 'bg-gold-400 w-6' : 'bg-white/30 hover:bg-white/50'
                  }`}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function FaqItem({ faq, index }) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <motion.div
      variants={fadeInUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      className={`luxury-card overflow-hidden transition-all duration-300 ${isOpen ? 'border-gold-500/30' : ''}`}
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-4 flex items-center justify-between text-left"
      >
        <span className="text-white font-medium">{faq.q}</span>
        <FaChevronLeft className={`w-3 h-3 text-gold-400 transition-transform duration-300 flex-shrink-0 ${
          isOpen ? '-rotate-90' : ''
        }`} />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <p className="px-6 pb-4 text-gray-400 text-sm leading-relaxed">{faq.a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default PackageDetail
