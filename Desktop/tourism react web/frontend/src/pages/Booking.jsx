import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import DatePicker from 'react-datepicker'
import toast from 'react-hot-toast'
import {
  FaCheck, FaArrowRight, FaArrowLeft, FaWhatsapp,
  FaCalendarAlt, FaUser, FaUsers, FaMapMarkerAlt,
  FaPen, FaClipboardCheck, FaStar, FaHotel,
  FaBaby, FaShieldAlt, FaSpinner, FaCheckCircle,
} from 'react-icons/fa'
import { packagesAPI, bookingsAPI } from '../services/api'
import { useScrollAnimation, fadeInUp } from '../hooks/useScrollAnimation'
import { usePageContent } from '../hooks/usePageContent'
import { formatPrice, validateEmail, validatePhone, whatsappLink } from '../utils/helpers'

const STEPS = [
  { id: 1, label: 'Package', icon: FaStar },
  { id: 2, label: 'Date', icon: FaCalendarAlt },
  { id: 3, label: 'Guests', icon: FaUsers },
  { id: 4, label: 'Details', icon: FaUser },
  { id: 5, label: 'Requests', icon: FaPen },
  { id: 6, label: 'Confirm', icon: FaClipboardCheck },
]

const timeSlots = ['05:00', '05:30', '06:00', '06:30', '07:00', '15:00', '16:00', '17:00']

function Booking() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [packages, setPackages] = useState([])
  const [currentStep, setCurrentStep] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const heroRef = useScrollAnimation()
  const content = usePageContent('booking')

  const [formData, setFormData] = useState({
    packageId: '',
    date: null,
    time: '',
    adults: 2,
    children: 0,
    name: '',
    email: '',
    phone: '',
    hotel: '',
    notes: '',
  })

  const [errors, setErrors] = useState({})

  useEffect(() => {
    const loadPackages = async () => {
      try {
        const { data } = await packagesAPI.getAll()
        setPackages(data.items || data || [])
      } catch {
        setPackages([])
      }
    }
    loadPackages()
  }, [])

  const selectedPackage = useMemo(
    () => packages.find((p) => p.id === formData.packageId),
    [packages, formData.packageId]
  )

  const totalPrice = useMemo(() => {
    if (!selectedPackage) return 0
    const base = selectedPackage.price
    const guestTotal = formData.adults + formData.children
    return base * guestTotal
  }, [selectedPackage, formData.adults, formData.children])

  const validateStep = () => {
    const newErrors = {}
    switch (currentStep) {
      case 1:
        if (!formData.packageId) newErrors.packageId = 'Please select a package'
        break
      case 2:
        if (!formData.date) newErrors.date = 'Please select a date'
        if (!formData.time) newErrors.time = 'Please select a time'
        break
      case 3:
        if (formData.adults < 1) newErrors.adults = 'At least 1 adult required'
        if (formData.adults + formData.children < 1) newErrors.guests = 'At least 1 guest required'
        if (selectedPackage && (formData.adults + formData.children) > (selectedPackage.max_participants || 99))
          newErrors.guests = `Maximum ${selectedPackage.max_participants || 'call for'} guests for this package`
        break
      case 4:
        if (!formData.name.trim()) newErrors.name = 'Name is required'
        if (!validateEmail(formData.email)) newErrors.email = 'Valid email is required'
        if (!validatePhone(formData.phone)) newErrors.phone = 'Valid phone is required'
        break
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleNext = () => {
    if (validateStep()) setCurrentStep((prev) => Math.min(prev + 1, 6))
  }

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1))
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    try {
      const bookingData = {
        package_id: formData.packageId,
        booking_date: formData.date?.toISOString().split('T')[0],
        booking_time: formData.time,
        num_participants: formData.adults + formData.children,
        customer_name: formData.name,
        customer_email: formData.email,
        customer_phone: formData.phone,
        special_requests: formData.notes,
      }
      const { data } = await bookingsAPI.create(bookingData)
      toast.success(t('booking.success'))
      navigate(`/booking/confirm/${data.id || 'new'}`, { state: { booking: bookingData, pkg: selectedPackage } })
    } catch {
      toast.error(t('common.error'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleWhatsApp = () => {
    const message = `Hello! I want to book the ${selectedPackage?.title} package on ${formData.date ? formData.date.toLocaleDateString() : 'TBD'} at ${formData.time || 'TBD'} for ${formData.adults} adults and ${formData.children} children. Name: ${formData.name}.`
    window.open(whatsappLink('212600000000', message), '_blank')
  }

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }))
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div>
            <h3 className="text-2xl font-playfair font-bold text-white mb-2">Select Your Package</h3>
            <p className="text-gray-400 mb-8">Choose the experience that suits you best.</p>
            <div className="grid sm:grid-cols-2 gap-4">
                {packages.map((pkg) => (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => updateField('packageId', pkg.id)}
                  className={`relative text-left p-5 rounded-xl border transition-all duration-300 ${
                    formData.packageId === pkg.id
                      ? 'border-gold-500 bg-gold-500/10 shadow-lg shadow-gold-500/10'
                      : 'border-white/10 bg-dark-800/50 hover:border-white/20'
                  }`}
                >
                  {formData.packageId === pkg.id && (
                    <FaCheckCircle className="absolute top-3 right-3 text-gold-400 w-5 h-5" />
                  )}
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0">
                      <img src={pkg.images?.[0]?.image_url || pkg.image || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80'} alt={pkg.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-white font-semibold text-sm">{pkg.title}</h4>
                      <p className="text-gold-400 font-bold mt-1">{formatPrice(pkg.price)}</p>
                      <p className="text-gray-500 text-xs mt-1">{pkg.duration} · {pkg.max_participants ? `Up to ${pkg.max_participants}` : 'Limited'} guests</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
            {errors.packageId && <p className="text-red-400 text-sm mt-2">{errors.packageId}</p>}
          </div>
        )

      case 2:
        return (
          <div>
            <h3 className="text-2xl font-playfair font-bold text-white mb-2">Select Date & Time</h3>
            <p className="text-gray-400 mb-8">Choose your preferred flight date and time slot.</p>
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Flight Date</label>
                <div className={`rounded-xl border ${errors.date ? 'border-red-500/50' : 'border-white/10'} overflow-hidden`}>
                  <DatePicker
                    selected={formData.date}
                    onChange={(date) => updateField('date', date)}
                    minDate={new Date()}
                    placeholderText="Select a date"
                    className="input-field border-0"
                    dateFormat="MMMM d, yyyy"
                    inline
                  />
                </div>
                {errors.date && <p className="text-red-400 text-xs mt-1">{errors.date}</p>}
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">Time Slot</label>
                <div className="grid grid-cols-2 gap-2">
                  {timeSlots.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => updateField('time', slot)}
                      className={`py-3 px-4 rounded-xl text-sm font-medium transition-all ${
                        formData.time === slot
                          ? 'gold-gradient text-dark-950 shadow-lg shadow-gold-500/25'
                          : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white border border-white/5'
                      }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
                {errors.time && <p className="text-red-400 text-xs mt-2">{errors.time}</p>}
                <div className="mt-6 p-4 rounded-xl bg-gold-500/5 border border-gold-500/20">
                  <p className="text-sm text-gold-400">
                    <FaCalendarAlt className="inline w-3 h-3 mr-2" />
                    Sunrise flights depart early morning for the best experience.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )

      case 3:
        return (
          <div>
            <h3 className="text-2xl font-playfair font-bold text-white mb-2">Number of Guests</h3>
            <p className="text-gray-400 mb-8">How many guests will be joining?</p>
            <div className="space-y-6 max-w-md">
              <div className="luxury-card p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FaUser className="w-5 h-5 text-gold-400" />
                    <div>
                      <h4 className="text-white font-semibold">Adults</h4>
                      <p className="text-gray-500 text-xs">Ages 13+</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => updateField('adults', Math.max(1, formData.adults - 1))}
                      className="w-8 h-8 rounded-full bg-white/5 text-white hover:bg-white/10 transition-all flex items-center justify-center"
                    >
                      -
                    </button>
                    <span className="text-white font-semibold w-8 text-center">{formData.adults}</span>
                    <button
                      type="button"
                      onClick={() => updateField('adults', Math.min(selectedPackage?.max_participants || 20, formData.adults + 1))}
                      className="w-8 h-8 rounded-full bg-white/5 text-white hover:bg-white/10 transition-all flex items-center justify-center"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
              <div className="luxury-card p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FaBaby className="w-5 h-5 text-gold-400" />
                    <div>
                      <h4 className="text-white font-semibold">Children</h4>
                      <p className="text-gray-500 text-xs">Ages 4-12</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => updateField('children', Math.max(0, formData.children - 1))}
                      className="w-8 h-8 rounded-full bg-white/5 text-white hover:bg-white/10 transition-all flex items-center justify-center"
                    >
                      -
                    </button>
                    <span className="text-white font-semibold w-8 text-center">{formData.children}</span>
                    <button
                      type="button"
                      onClick={() => updateField('children', Math.min(4, formData.children + 1))}
                      className="w-8 h-8 rounded-full bg-white/5 text-white hover:bg-white/10 transition-all flex items-center justify-center"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
              {errors.guests && <p className="text-red-400 text-sm">{errors.guests}</p>}
              {errors.adults && <p className="text-red-400 text-sm">{errors.adults}</p>}
              {selectedPackage && (
                <div className="p-4 rounded-xl bg-dark-800/50 border border-white/5">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-400">Total Guests</span>
                    <span className="text-white font-semibold">{formData.adults + formData.children} / {selectedPackage.max_participants || '?'} max</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )

      case 4:
        return (
          <div>
            <h3 className="text-2xl font-playfair font-bold text-white mb-2">Personal Details</h3>
            <p className="text-gray-400 mb-8">We need some information to complete your booking.</p>
            <div className="space-y-5 max-w-lg">
              <div>
                <label className="block text-sm text-gray-400 mb-1.5">{t('booking.name')} *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  className={`input-field ${errors.name ? 'border-red-500/50' : ''}`}
                  placeholder="John Doe"
                />
                {errors.name && <span className="text-red-400 text-xs mt-1">{errors.name}</span>}
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1.5">{t('booking.email')} *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  className={`input-field ${errors.email ? 'border-red-500/50' : ''}`}
                  placeholder="john@example.com"
                />
                {errors.email && <span className="text-red-400 text-xs mt-1">{errors.email}</span>}
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1.5">{t('booking.phone')} *</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  className={`input-field ${errors.phone ? 'border-red-500/50' : ''}`}
                  placeholder="+212 6XX XXX XXX"
                />
                {errors.phone && <span className="text-red-400 text-xs mt-1">{errors.phone}</span>}
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1.5">{t('booking.hotel')}</label>
                <div className="relative">
                  <FaHotel className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
                  <input
                    type="text"
                    value={formData.hotel}
                    onChange={(e) => updateField('hotel', e.target.value)}
                    className="input-field pl-10"
                    placeholder="Hotel/Riad Name (optional)"
                  />
                </div>
              </div>
            </div>
          </div>
        )

      case 5:
        return (
          <div>
            <h3 className="text-2xl font-playfair font-bold text-white mb-2">Special Requests</h3>
            <p className="text-gray-400 mb-8">Let us know if you have any special requirements.</p>
            <div className="max-w-lg">
              <label className="block text-sm text-gray-400 mb-1.5">{t('booking.notes')}</label>
              <textarea
                value={formData.notes}
                onChange={(e) => updateField('notes', e.target.value)}
                className="input-field min-h-[180px] resize-none"
                placeholder="Dietary requirements, medical conditions, celebration requests, etc..."
                rows={6}
              />
              <div className="flex flex-wrap gap-2 mt-4">
                {[
                  'Vegetarian meal',
                  'Vegan meal',
                  'Gluten-free',
                  'Anniversary',
                  'Birthday',
                  'Proposal',
                  'Wheelchair access',
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => updateField('notes', formData.notes + (formData.notes ? ', ' : '') + suggestion)}
                    className="text-xs px-3 py-1.5 rounded-full bg-white/5 text-gray-400 hover:bg-gold-500/10 hover:text-gold-400 transition-all border border-white/5"
                  >
                    + {suggestion}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )

      case 6:
        return (
          <div>
            <h3 className="text-2xl font-playfair font-bold text-white mb-2">Confirm Your Booking</h3>
            <p className="text-gray-400 mb-8">Please review your booking details before confirming.</p>
            <div className="space-y-4 max-w-2xl">
              <div className="luxury-card p-6">
                <h4 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <FaStar className="text-gold-400 w-4 h-4" /> Package
                </h4>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0">
                    <img
                      src={selectedPackage?.images?.[0]?.image_url || selectedPackage?.image || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80'}
                      alt={selectedPackage?.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="text-white font-semibold">{selectedPackage?.title}</p>
                    <p className="text-gold-400 text-sm">{formatPrice(selectedPackage?.price || 0)} per person</p>
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="luxury-card p-5">
                  <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <FaCalendarAlt className="text-gold-400 w-4 h-4" /> Date & Time
                  </h4>
                  <p className="text-white">{formData.date?.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  <p className="text-gold-400">{formData.time}</p>
                </div>
                <div className="luxury-card p-5">
                  <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <FaUsers className="text-gold-400 w-4 h-4" /> Guests
                  </h4>
                  <p className="text-white">{formData.adults} Adult{formData.adults !== 1 ? 's' : ''}</p>
                  {formData.children > 0 && <p className="text-gray-400">{formData.children} Children</p>}
                </div>
              </div>

              <div className="luxury-card p-5">
                <h4 className="text-white font-semibold mb-3 flex items-center gap-2">
                  <FaUser className="text-gold-400 w-4 h-4" /> Personal Details
                </h4>
                <div className="space-y-1 text-sm">
                  <p><span className="text-gray-400">Name:</span> <span className="text-white">{formData.name}</span></p>
                  <p><span className="text-gray-400">Email:</span> <span className="text-white">{formData.email}</span></p>
                  <p><span className="text-gray-400">Phone:</span> <span className="text-white">{formData.phone}</span></p>
                  {formData.hotel && <p><span className="text-gray-400">Hotel:</span> <span className="text-white">{formData.hotel}</span></p>}
                </div>
              </div>

              {formData.notes && (
                <div className="luxury-card p-5">
                  <h4 className="text-white font-semibold mb-2 flex items-center gap-2">
                    <FaPen className="text-gold-400 w-4 h-4" /> Special Requests
                  </h4>
                  <p className="text-gray-400 text-sm">{formData.notes}</p>
                </div>
              )}

              <div className="luxury-card p-6 border-gold-500/30 bg-gradient-to-r from-gold-500/5 to-transparent">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-400 text-sm">Total Price</p>
                    <p className="text-3xl font-playfair font-bold gold-text">{formatPrice(totalPrice)}</p>
                    <p className="text-gray-500 text-xs mt-1">for {formData.adults + formData.children} guest{formData.adults + formData.children !== 1 ? 's' : ''}</p>
                  </div>
                  <FaShieldAlt className="w-10 h-10 text-gold-400/30" />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="btn-primary flex-1 flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <FaSpinner className="w-5 h-5 animate-spin" />
                  ) : (
                    <FaCheck className="w-4 h-4" />
                  )}
                  {submitting ? t('common.loading') : t('booking.submit')}
                </button>
                <button
                  onClick={handleWhatsApp}
                  className="btn-secondary flex items-center justify-center gap-2 flex-1"
                >
                  <FaWhatsapp className="w-4 h-4" />
                  {t('booking.whatsapp')}
                </button>
              </div>
            </div>
          </div>
        )
    }
  }

  return (
    <>
      <Helmet>
        <title>{t('booking.title')} | Marrakech Montgolfière</title>
        <meta name="description" content={t('booking.subtitle')} />
      </Helmet>

      {/* Hero */}
      <section className="relative min-h-[40vh] flex items-center justify-center overflow-hidden">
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
            {content.hero_title || t('booking.title')}
          </h1>
          <p className="text-xl text-gray-300 font-light max-w-2xl mx-auto">
            {content.hero_subtitle || t('booking.subtitle')}
          </p>
        </motion.div>
      </section>

      {/* Progress Indicator */}
      <section className="sticky top-20 z-30 bg-dark-950/95 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {STEPS.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-500 ${
                      currentStep > step.id
                        ? 'gold-gradient text-dark-950'
                        : currentStep === step.id
                        ? 'gold-gradient text-dark-950 shadow-lg shadow-gold-500/30'
                        : 'bg-dark-700 text-gray-500'
                    }`}
                  >
                    {currentStep > step.id ? (
                      <FaCheck className="w-4 h-4" />
                    ) : (
                      <step.icon className="w-4 h-4" />
                    )}
                  </div>
                  <span className={`text-[10px] uppercase tracking-wider mt-1 hidden md:block ${
                    currentStep >= step.id ? 'text-gold-400' : 'text-gray-600'
                  }`}>
                    {step.label}
                  </span>
                </div>
                {index < STEPS.length - 1 && (
                  <div className={`hidden md:block w-8 lg:w-16 h-0.5 mx-2 transition-colors duration-500 ${
                    currentStep > step.id ? 'bg-gold-500' : 'bg-dark-700'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Booking Form */}
      <section className="py-12 md:py-20 px-4 bg-dark-950">
        <div className="max-w-4xl mx-auto">
          <div className="luxury-card p-6 md:p-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                {renderStepContent()}
              </motion.div>
            </AnimatePresence>

            {/* Navigation Buttons */}
            {currentStep < 6 && (
              <div className="flex items-center justify-between mt-10 pt-8 border-t border-white/5">
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={currentStep === 1}
                  className="btn-dark flex items-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <FaArrowLeft className="w-3 h-3" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-primary flex items-center gap-2"
                >
                  Next Step
                  <FaArrowRight className="w-3 h-3" />
                </button>
              </div>
            )}

            {currentStep === 6 && (
              <p className="text-center text-gray-500 text-xs mt-6">
                <FaShieldAlt className="inline w-3 h-3 mr-1" />
                Your information is secure and will only be used for your booking.
              </p>
            )}
          </div>
        </div>
      </section>
    </>
  )
}

export default Booking
