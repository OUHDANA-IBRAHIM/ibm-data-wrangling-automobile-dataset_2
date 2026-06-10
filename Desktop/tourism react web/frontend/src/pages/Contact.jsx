import { useState } from 'react'
import { motion } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import {
  FaMapMarkerAlt, FaPhone, FaEnvelope, FaClock,
  FaWhatsapp, FaFacebook, FaInstagram, FaTwitter,
  FaLinkedin, FaYoutube, FaPaperPlane, FaCheckCircle,
  FaSpinner,
} from 'react-icons/fa'
import { contactAPI } from '../services/api'
import { useScrollAnimation, fadeInUp, fadeInLeft, fadeInRight, staggerContainer } from '../hooks/useScrollAnimation'
import { usePageContent } from '../hooks/usePageContent'
import { validateEmail, validatePhone, whatsappLink } from '../utils/helpers'

const businessInfo = [
  { icon: FaMapMarkerAlt, titleKey: 'contact.business.address', info: ['47 Rue de la Liberté, Guéliz', 'Marrakech 40000, Morocco'], color: 'text-red-400' },
  { icon: FaPhone, titleKey: 'contact.business.phone', info: ['+212 6XX XXX XXX', '+212 5XX XX XX XX'], color: 'text-green-400' },
  { icon: FaEnvelope, titleKey: 'contact.business.email', info: ['info@marrakechmontgolfiere.com', 'reservations@marrakechmontgolfiere.com'], color: 'text-blue-400' },
  { icon: FaClock, titleKey: 'contact.business.hours', info: ['Mon - Sat: 8:00 - 20:00', 'Sunday: 9:00 - 17:00'], color: 'text-gold-400' },
]

const socialLinks = [
  { icon: FaFacebook, href: '#', label: 'Facebook', color: 'hover:text-blue-500' },
  { icon: FaInstagram, href: '#', label: 'Instagram', color: 'hover:text-pink-500' },
  { icon: FaTwitter, href: '#', label: 'Twitter', color: 'hover:text-sky-400' },
  { icon: FaLinkedin, href: '#', label: 'LinkedIn', color: 'hover:text-blue-600' },
  { icon: FaYoutube, href: '#', label: 'YouTube', color: 'hover:text-red-500' },
]

function Contact() {
  const { t } = useTranslation()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const heroRef = useScrollAnimation()
  const formRef = useScrollAnimation()
  const content = usePageContent('contact')

  const validate = () => {
    const newErrors = {}
    if (!formData.name.trim()) newErrors.name = t('contact.errors.name_required')
    if (!validateEmail(formData.email)) newErrors.email = t('contact.errors.email_invalid')
    if (formData.phone && !validatePhone(formData.phone)) newErrors.phone = t('contact.errors.phone_invalid')
    if (!formData.subject.trim()) newErrors.subject = t('contact.errors.subject_required')
    if (!formData.message.trim()) newErrors.message = t('contact.errors.message_required')
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    try {
      await contactAPI.create(formData)
      setSubmitted(true)
      toast.success(t('contact.success'))
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' })
    } catch {
      toast.error(t('common.error'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleWhatsApp = () => {
    const message = `Hello! I am interested in your hot air balloon experiences in Marrakech.`
    window.open(whatsappLink('212600000000', message), '_blank')
  }

  return (
    <>
      <Helmet>
        <title>{t('contact.title')} | Marrakech Montgolfière</title>
        <meta name="description" content={t('contact.subtitle')} />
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
          <h1 className="text-5xl md:text-7xl font-playfair font-bold gold-text mb-6 text-shadow-lg">
            {content.hero_title || t('contact.title')}
          </h1>
          <p className="text-xl text-gray-300 font-light max-w-2xl mx-auto">
            {content.hero_subtitle || t('contact.subtitle')}
          </p>
        </motion.div>
      </section>

      {/* Contact Content */}
      <section className="py-12 md:py-20 px-4 bg-dark-950">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-5 gap-10">
            {/* Contact Form */}
            <motion.div
              ref={formRef.ref}
              variants={fadeInLeft}
              initial="hidden"
              animate={formRef.controls}
              className="lg:col-span-3"
            >
              <div className="luxury-card p-8">
                {submitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-12"
                  >
                    <FaCheckCircle className="w-16 h-16 text-green-400 mx-auto mb-6" />
                    <h3 className="text-2xl font-playfair font-bold text-white mb-2">{t('contact.success')}</h3>
                    <p className="text-gray-400 mb-8">{t('contact.success_message')}</p>
                    <button
                      onClick={() => setSubmitted(false)}
                      className="btn-secondary"
                    >
                      {t('contact.send_another')}
                    </button>
                  </motion.div>
                ) : (
                  <>
                    <h2 className="text-2xl font-playfair font-bold text-white mb-2">{t('contact.form_title')}</h2>
                    <p className="text-gray-400 text-sm mb-8">{t('contact.form_description')}</p>
                    <form onSubmit={handleSubmit} className="space-y-5">
                      <div className="grid sm:grid-cols-2 gap-5">
                        <div>
                          <label className="block text-sm text-gray-400 mb-1.5">{t('contact.name')} *</label>
                          <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className={`input-field ${errors.name ? 'border-red-500/50 focus:border-red-500' : ''}`}
                            placeholder="John Doe"
                          />
                          {errors.name && <span className="text-red-400 text-xs mt-1">{errors.name}</span>}
                        </div>
                        <div>
                          <label className="block text-sm text-gray-400 mb-1.5">{t('contact.emailLabel')} *</label>
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className={`input-field ${errors.email ? 'border-red-500/50 focus:border-red-500' : ''}`}
                            placeholder="john@example.com"
                          />
                          {errors.email && <span className="text-red-400 text-xs mt-1">{errors.email}</span>}
                        </div>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-5">
                        <div>
                          <label className="block text-sm text-gray-400 mb-1.5">{t('contact.phone')}</label>
                          <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            className={`input-field ${errors.phone ? 'border-red-500/50 focus:border-red-500' : ''}`}
                            placeholder="+212 6XX XXX XXX"
                          />
                          {errors.phone && <span className="text-red-400 text-xs mt-1">{errors.phone}</span>}
                        </div>
                        <div>
                          <label className="block text-sm text-gray-400 mb-1.5">{t('contact.subject')} *</label>
                          <input
                            type="text"
                            name="subject"
                            value={formData.subject}
                            onChange={handleChange}
                            className={`input-field ${errors.subject ? 'border-red-500/50 focus:border-red-500' : ''}`}
                            placeholder="Booking Inquiry"
                          />
                          {errors.subject && <span className="text-red-400 text-xs mt-1">{errors.subject}</span>}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm text-gray-400 mb-1.5">{t('contact.messageLabel')} *</label>
                        <textarea
                          name="message"
                          value={formData.message}
                          onChange={handleChange}
                          className={`input-field min-h-[140px] resize-none ${errors.message ? 'border-red-500/50 focus:border-red-500' : ''}`}
                          placeholder="Tell us about your inquiry..."
                          rows={5}
                        />
                        {errors.message && <span className="text-red-400 text-xs mt-1">{errors.message}</span>}
                      </div>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="btn-primary w-full flex items-center justify-center gap-2"
                      >
                        {submitting ? (
                          <FaSpinner className="w-5 h-5 animate-spin" />
                        ) : (
                          <FaPaperPlane className="w-4 h-4" />
                        )}
                        {submitting ? t('common.loading') : t('contact.send')}
                      </button>
                    </form>
                  </>
                )}
              </div>
            </motion.div>

            {/* Info Sidebar */}
            <motion.div
              variants={fadeInRight}
              initial="hidden"
              animate={formRef.controls}
              className="lg:col-span-2 space-y-6"
            >
              {/* Business Info Cards */}
              {businessInfo.map((item, i) => (
                <motion.div
                  key={item.titleKey}
                  variants={staggerContainer}
                  className="luxury-card p-5 flex items-start gap-4 group hover:border-gold-500/30 transition-all"
                >
                  <div className={`w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform ${item.color}`}>
                    <item.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold text-sm mb-1">{t(item.titleKey)}</h3>
                    {item.info.map((line, j) => (
                      <p key={j} className="text-gray-400 text-sm">{line}</p>
                    ))}
                  </div>
                </motion.div>
              ))}

              {/* WhatsApp CTA */}
              <motion.div variants={fadeInUp} className="luxury-card p-6 bg-green-500/5 border-green-500/20">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center flex-shrink-0">
                    <FaWhatsapp className="w-6 h-6 text-green-400" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-white font-semibold mb-1">Chat on WhatsApp</h3>
                    <p className="text-gray-400 text-sm mb-4">Get instant answers from our team.</p>
                    <button onClick={handleWhatsApp} className="btn-secondary text-sm border-green-500/50 text-green-400 hover:bg-green-500/10 flex items-center gap-2">
                      <FaWhatsapp className="w-4 h-4" />
                      {t('contact.whatsapp')}
                    </button>
                  </div>
                </div>
              </motion.div>

              {/* Social Links */}
              <motion.div variants={fadeInUp} className="luxury-card p-6">
                <h3 className="text-white font-semibold mb-4">Follow Us</h3>
                <div className="flex items-center gap-3">
                  {socialLinks.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 ${social.color} transition-all hover:bg-white/10`}
                      title={social.label}
                    >
                      <social.icon className="w-4 h-4" />
                    </a>
                  ))}
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Google Maps */}
      <section className="relative h-[400px]">
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d13573.529156704765!2d-8.011664!3d31.629472!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xdafee8d96107951%3A0x6c5ce4f5f6b5c1f!2sMarrakech%2C%20Morocco!5e0!3m2!1sen!2s!4v1"
          width="100%"
          height="100%"
          style={{ border: 0, filter: 'invert(90%) hue-rotate(180deg) saturate(0.5)' }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title="Marrakech Montgolfière Location"
        />
        <div className="absolute inset-0 pointer-events-none border-4 border-dark-950" />
      </section>
    </>
  )
}

export default Contact
