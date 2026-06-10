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
  { id: 1, labelKey: 'booking.steps.package', icon: FaStar },
  { id: 2, labelKey: 'booking.steps.date', icon: FaCalendarAlt },
  { id: 3, labelKey: 'booking.steps.guests', icon: FaUsers },
  { id: 4, labelKey: 'booking.steps.details', icon: FaUser },
  { id: 5, labelKey: 'booking.steps.requests', icon: FaPen },
  { id: 6, labelKey: 'booking.steps.confirm', icon: FaClipboardCheck },
]

const timeSlots = {
  morning: [
    { time: '05:00', label: 'Sunrise (5:00 AM)', icon: '☀️' },
    { time: '05:30', label: 'Early Morning (5:30 AM)', icon: '🌅' },
    { time: '06:00', label: 'Morning Light (6:00 AM)', icon: '☀️' },
    { time: '06:30', label: 'Late Morning (6:30 AM)', icon: '☀️' },
    { time: '07:00', label: 'Breakfast Flight (7:00 AM)', icon: '🥐' },
  ],
  evening: [
    { time: '15:00', label: 'Afternoon (3:00 PM)', icon: '🌤️' },
    { time: '16:00', label: 'Golden Hour (4:00 PM)', icon: '🌅' },
    { time: '17:00', label: 'Sunset Flight (5:00 PM)', icon: '🌇' },
  ],
}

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
        if (!formData.packageId) newErrors.packageId = t('booking.errors.select_package')
        break
      case 2:
        if (!formData.date) newErrors.date = t('booking.errors.select_date')
        if (!formData.time) newErrors.time = t('booking.errors.select_time')
        break
      case 3:
        if (formData.adults < 1) newErrors.adults = t('booking.errors.adult_required')
        if (formData.adults + formData.children < 1) newErrors.guests = t('booking.errors.guest_required')
        if (selectedPackage && (formData.adults + formData.children) > (selectedPackage.max_participants || 99))
          newErrors.guests = t('booking.errors.max_guests', { max: selectedPackage.max_participants || t('booking.call_for_details') })
        break
      case 4:
        if (!formData.name.trim()) newErrors.name = t('booking.errors.name_required')
        if (!validateEmail(formData.email)) newErrors.email = t('booking.errors.email_required')
        if (!validatePhone(formData.phone)) newErrors.phone = t('booking.errors.phone_required')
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
            <h3 className="text-2xl font-playfair font-bold text-gray-900 mb-2">{t('booking.step_titles.package')}</h3>
            <p className="text-gray-500 mb-8">{t('booking.step_subtitles.package')}</p>
            <div className="grid sm:grid-cols-2 gap-4">
                {packages.map((pkg) => (
                <button
                  key={pkg.id}
                  type="button"
                  onClick={() => updateField('packageId', pkg.id)}
                  className={`relative text-left p-5 rounded-xl border-2 transition-all duration-300 ${
                    formData.packageId === pkg.id
                      ? 'border-orange-500 bg-orange-50 shadow-md'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  {formData.packageId === pkg.id && (
                    <FaCheckCircle className="absolute top-3 right-3 text-orange-500 w-5 h-5" />
                  )}
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0">
                      <img src={pkg.images?.[0]?.image_url || pkg.image || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80'} alt={pkg.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-gray-900 font-semibold text-sm">{pkg.title}</h4>
                      <p className="text-orange-500 font-bold mt-1">{formatPrice(pkg.price)}</p>
                      <p className="text-gray-400 text-xs mt-1">{pkg.duration} · {pkg.max_participants ? `Up to ${pkg.max_participants}` : 'Limited'} guests</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
            {errors.packageId && <p className="text-red-500 text-sm mt-2">{errors.packageId}</p>}
          </div>
        )

      case 2:
        return (
          <div>
            <h3 className="text-2xl font-playfair font-bold text-gray-900 mb-2">{t('booking.step_titles.date')}</h3>
            <p className="text-gray-500 mb-6">{t('booking.step_subtitles.date')}</p>

            <div className="grid lg:grid-cols-5 gap-6">
              {/* Calendar */}
              <div className="lg:col-span-3">
                <div className={`border-2 rounded-2xl overflow-hidden bg-white ${errors.date ? 'border-red-300' : 'border-gray-200'}`}>
                  <div className="bg-orange-50 px-5 py-3 border-b border-orange-100">
                    <span className="text-sm font-semibold text-orange-700">
                      {formData.date
                        ? formData.date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
                        : 'Pick a date'}
                    </span>
                  </div>
                  <DatePicker
                    selected={formData.date}
                    onChange={(date) => updateField('date', date)}
                    minDate={new Date()}
                    inline
                    calendarClassName="booking-calendar"
                  />
                </div>
                {errors.date && <p className="text-red-500 text-xs mt-1">{errors.date}</p>}
              </div>

              {/* Time Slots */}
              <div className="lg:col-span-2 space-y-5">
                {/* Morning */}
                <div>
                  <h4 className="text-xs uppercase tracking-wider text-gray-400 font-semibold mb-2 flex items-center gap-2">
                    <span>🌅</span> {t('booking.timeslots.sunrise')}
                  </h4>
                  <div className="space-y-2">
                    {timeSlots.morning.map((slot) => (
                      <button
                        key={slot.time}
                        type="button"
                        onClick={() => updateField('time', slot.time)}
                        className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-all flex items-center gap-3 ${
                          formData.time === slot.time
                            ? 'border-orange-500 bg-orange-50 shadow-md shadow-orange-500/10'
                            : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        <span className="text-lg">{slot.icon}</span>
                        <div className="flex-1">
                          <span className={`block text-sm font-semibold ${formData.time === slot.time ? 'text-orange-600' : 'text-gray-700'}`}>
                            {slot.time}
                          </span>
                          <span className="block text-xs text-gray-400">{slot.label}</span>
                        </div>
                        {formData.time === slot.time && (
                          <FaCheckCircle className="text-orange-500 w-5 h-5 flex-shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Evening */}
                <div>
                  <h4 className="text-xs uppercase tracking-wider text-gray-400 font-semibold mb-2 flex items-center gap-2">
                    <span>🌇</span> {t('booking.timeslots.evening')}
                  </h4>
                  <div className="space-y-2">
                    {timeSlots.evening.map((slot) => (
                      <button
                        key={slot.time}
                        type="button"
                        onClick={() => updateField('time', slot.time)}
                        className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-all flex items-center gap-3 ${
                          formData.time === slot.time
                            ? 'border-orange-500 bg-orange-50 shadow-md shadow-orange-500/10'
                            : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        <span className="text-lg">{slot.icon}</span>
                        <div className="flex-1">
                          <span className={`block text-sm font-semibold ${formData.time === slot.time ? 'text-orange-600' : 'text-gray-700'}`}>
                            {slot.time}
                          </span>
                          <span className="block text-xs text-gray-400">{slot.label}</span>
                        </div>
                        {formData.time === slot.time && (
                          <FaCheckCircle className="text-orange-500 w-5 h-5 flex-shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {errors.time && <p className="text-red-500 text-xs">{errors.time}</p>}

                {/* Selection Summary */}
                {formData.date && formData.time && (
                  <div className="p-4 rounded-xl bg-green-50 border border-green-200">
                    <p className="text-sm text-green-700 flex items-center gap-2">
                      <FaCheckCircle className="w-4 h-4" />
                      <strong>{formData.date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</strong> at <strong>{formData.time}</strong>
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )

      case 3:
        return (
          <div>
            <h3 className="text-2xl font-playfair font-bold text-gray-900 mb-2">{t('booking.step_titles.guests')}</h3>
            <p className="text-gray-500 mb-8">{t('booking.step_subtitles.guests')}</p>
            <div className="space-y-6 max-w-md">
              <div className="bg-white border border-gray-200 rounded-2xl p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FaUser className="w-5 h-5 text-orange-500" />
                    <div>
                      <h4 className="text-gray-900 font-semibold">{t('booking.adults')}</h4>
                      <p className="text-gray-400 text-xs">{t('booking.adults_age')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button type="button" onClick={() => updateField('adults', Math.max(1, formData.adults - 1))}
                      className="w-8 h-8 rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all flex items-center justify-center font-medium">-</button>
                    <span className="text-gray-900 font-semibold w-8 text-center">{formData.adults}</span>
                    <button type="button" onClick={() => updateField('adults', Math.min(selectedPackage?.max_participants || 20, formData.adults + 1))}
                      className="w-8 h-8 rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all flex items-center justify-center font-medium">+</button>
                  </div>
                </div>
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FaBaby className="w-5 h-5 text-orange-500" />
                    <div>
                      <h4 className="text-gray-900 font-semibold">{t('booking.children')}</h4>
                      <p className="text-gray-400 text-xs">{t('booking.children_age')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button type="button" onClick={() => updateField('children', Math.max(0, formData.children - 1))}
                      className="w-8 h-8 rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all flex items-center justify-center font-medium">-</button>
                    <span className="text-gray-900 font-semibold w-8 text-center">{formData.children}</span>
                    <button type="button" onClick={() => updateField('children', Math.min(4, formData.children + 1))}
                      className="w-8 h-8 rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all flex items-center justify-center font-medium">+</button>
                  </div>
                </div>
              </div>
              {errors.guests && <p className="text-red-500 text-sm">{errors.guests}</p>}
              {selectedPackage && (
                <div className="p-4 rounded-xl bg-gray-50 border border-gray-200">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Total Guests</span>
                    <span className="text-gray-900 font-semibold">{formData.adults + formData.children} / {selectedPackage.max_participants || '?'} max</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )

      case 4:
        return (
          <div>
            <h3 className="text-2xl font-playfair font-bold text-gray-900 mb-2">{t('booking.step_titles.details')}</h3>
            <p className="text-gray-500 mb-8">{t('booking.step_subtitles.details')}</p>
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
            <h3 className="text-2xl font-playfair font-bold text-gray-900 mb-2">{t('booking.step_titles.requests')}</h3>
            <p className="text-gray-500 mb-8">{t('booking.step_subtitles.requests')}</p>
            <div className="max-w-lg">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Notes</label>
              <textarea value={formData.notes} onChange={(e) => updateField('notes', e.target.value)}
                className="w-full bg-white border border-gray-200 rounded-xl p-4 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 text-sm min-h-[180px] resize-none"
                placeholder="Dietary requirements, medical conditions, celebration requests, etc..." rows={6} />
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
                    className="text-xs px-3 py-1.5 rounded-full bg-gray-100 text-gray-600 hover:bg-orange-50 hover:text-orange-500 transition-all border border-gray-200"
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
            <h3 className="text-2xl font-playfair font-bold text-gray-900 mb-2">{t('booking.step_titles.confirm')}</h3>
            <p className="text-gray-500 mb-8">{t('booking.step_subtitles.confirm')}</p>
            <div className="space-y-4 max-w-2xl">
              <div className="bg-white border border-gray-200 rounded-2xl p-6">
                <h4 className="text-gray-900 font-semibold mb-4 flex items-center gap-2">
                  <FaStar className="text-orange-500 w-4 h-4" /> Package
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
                    <p className="text-gray-900 font-semibold">{selectedPackage?.title}</p>
                    <p className="text-orange-500 text-sm">{formatPrice(selectedPackage?.price || 0)} per person</p>
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="bg-white border border-gray-200 rounded-2xl p-5">
                  <h4 className="text-gray-900 font-semibold mb-3 flex items-center gap-2">
                    <FaCalendarAlt className="text-orange-500 w-4 h-4" /> {t('booking.summary.date_time')}
                  </h4>
                  <p className="text-gray-700">{formData.date?.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  <p className="text-orange-500 font-medium">{formData.time}</p>
                </div>
                <div className="bg-white border border-gray-200 rounded-2xl p-5">
                  <h4 className="text-gray-900 font-semibold mb-3 flex items-center gap-2">
                    <FaUsers className="text-orange-500 w-4 h-4" /> {t('booking.summary.guests')}
                  </h4>
                  <p className="text-gray-700">{formData.adults} Adult{formData.adults !== 1 ? 's' : ''}</p>
                  {formData.children > 0 && <p className="text-gray-500">{formData.children} Children</p>}
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-2xl p-5">
                <h4 className="text-gray-900 font-semibold mb-3 flex items-center gap-2">
                  <FaUser className="text-orange-500 w-4 h-4" /> {t('booking.summary.personal_details')}
                </h4>
                <div className="space-y-1 text-sm">
                  <p><span className="text-gray-500">{t('booking.name')}:</span> <span className="text-gray-900">{formData.name}</span></p>
                  <p><span className="text-gray-500">{t('booking.email')}:</span> <span className="text-gray-900">{formData.email}</span></p>
                  <p><span className="text-gray-500">{t('booking.phone')}:</span> <span className="text-gray-900">{formData.phone}</span></p>
                  {formData.hotel && <p><span className="text-gray-500">{t('booking.hotel')}:</span> <span className="text-gray-900">{formData.hotel}</span></p>}
                </div>
              </div>

              {formData.notes && (
                <div className="bg-white border border-gray-200 rounded-2xl p-5">
                  <h4 className="text-gray-900 font-semibold mb-2 flex items-center gap-2">
                    <FaPen className="text-orange-500 w-4 h-4" /> {t('booking.summary.special_requests')}
                  </h4>
                  <p className="text-gray-500 text-sm">{formData.notes}</p>
                </div>
              )}

              <div className="bg-orange-50 border border-orange-200 rounded-2xl p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">Total Price</p>
                    <p className="text-3xl font-playfair font-bold text-orange-500">{formatPrice(totalPrice)}</p>
                    <p className="text-gray-400 text-xs mt-1">{t('booking.for_guests', { count: formData.adults + formData.children })}</p>
                  </div>
                  <FaShieldAlt className="w-10 h-10 text-orange-200" />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <button onClick={handleSubmit} disabled={submitting}
                  className="flex-1 flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-medium rounded-full py-4 px-6 transition-all shadow-sm shadow-orange-500/20 disabled:opacity-50 text-sm uppercase tracking-wider">
                  {submitting ? <FaSpinner className="w-5 h-5 animate-spin" /> : <FaCheck className="w-4 h-4" />}
                  {submitting ? t('booking.processing') : t('booking.confirm_booking')}
                </button>
                <button onClick={handleWhatsApp}
                  className="flex-1 flex items-center justify-center gap-2 border-2 border-orange-400 text-orange-600 hover:bg-orange-50 font-medium rounded-full py-4 px-6 transition-all text-sm">
                  <FaWhatsapp className="w-4 h-4" />
                  {t('booking.whatsapp_button')}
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
          <p className="text-xl text-gray-600 font-light max-w-2xl mx-auto">
            {content.hero_subtitle || t('booking.subtitle')}
          </p>
        </motion.div>
      </section>

      {/* Progress Indicator */}
      <section className="sticky top-20 z-30 bg-white/95 backdrop-blur-xl border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {STEPS.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                      currentStep > step.id
                        ? 'bg-orange-500 text-white'
                        : currentStep === step.id
                        ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/30'
                        : 'bg-gray-200 text-gray-400'
                    }`}
                  >
                    {currentStep > step.id ? (
                      <FaCheck className="w-4 h-4" />
                    ) : (
                      <step.icon className="w-4 h-4" />
                    )}
                  </div>
                  <span className={`text-[10px] uppercase tracking-wider mt-1 hidden md:block ${
                    currentStep >= step.id ? 'text-orange-500 font-semibold' : 'text-gray-400'
                  }`}>
                    {t(step.labelKey)}
                  </span>
                </div>
                {index < STEPS.length - 1 && (
                  <div className={`hidden md:block w-8 lg:w-16 h-0.5 mx-2 transition-colors duration-300 ${
                    currentStep > step.id ? 'bg-orange-500' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Booking Form */}
      <section className="py-12 md:py-20 px-4 bg-white">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-10 shadow-sm">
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
              <div className="flex items-center justify-between mt-10 pt-8 border-t border-gray-200">
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={currentStep === 1}
                  className="px-6 py-3 border border-gray-300 text-gray-600 rounded-full text-sm font-medium hover:bg-gray-50 transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <FaArrowLeft className="w-3 h-3" />
                  {t('booking.back')}
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-6 py-3 bg-orange-500 text-white rounded-full text-sm font-medium hover:bg-orange-600 transition-all shadow-sm shadow-orange-500/20 flex items-center gap-2"
                >
                  {t('booking.next_step')}
                  <FaArrowRight className="w-3 h-3" />
                </button>
              </div>
            )}

            {currentStep === 6 && (
              <p className="text-center text-gray-400 text-xs mt-6">
                <FaShieldAlt className="inline w-3 h-3 mr-1" />
                {t('booking.security_note')}
              </p>
            )}
          </div>
        </div>
      </section>
    </>
  )
}

export default Booking
