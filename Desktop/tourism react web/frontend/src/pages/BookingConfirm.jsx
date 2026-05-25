import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { Link, useParams, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { format } from 'date-fns'
import {
  FaCheckCircle, FaWhatsapp, FaHome, FaStar,
  FaCalendarAlt, FaClock, FaUser, FaUsers,
  FaMapMarkerAlt, FaPhone, FaEnvelope, FaPrint,
  FaShareAlt, FaHotel, FaPen,
} from 'react-icons/fa'
import { bookingsAPI } from '../services/api'
import { formatPrice, whatsappLink } from '../utils/helpers'

const BookingConfirm = () => {
  const { id } = useParams()
  const location = useLocation()
  const { t } = useTranslation()
  const [booking, setBooking] = useState(location.state?.booking || null)
  const [pkg, setPkg] = useState(location.state?.pkg || null)
  const [loading, setLoading] = useState(!booking)
  const [showConfetti, setShowConfetti] = useState(true)

  const referenceNumber = id === 'new'
    ? `MB-${Date.now().toString(36).toUpperCase()}`
    : `MB-${id?.toString().toUpperCase().slice(-6)}`

  useEffect(() => {
    if (!booking && id && id !== 'new') {
      const loadBooking = async () => {
        try {
          const { data } = await bookingsAPI.getById(id)
          setBooking(data)
          setPkg(data.package)
        } catch {
          setBooking({
            name: 'Guest',
            email: 'guest@example.com',
            phone: '+212 6XX XXX XXX',
            date: new Date().toISOString(),
            time: '06:00',
            adults: 2,
            children: 0,
            hotel: 'Example Riad',
            notes: 'No special requests',
            totalPrice: 5000,
            packageName: 'VIP Balloon Experience',
          })
          setPkg({ title: 'VIP Balloon Experience', price: 5000 })
        } finally {
          setLoading(false)
        }
      }
      loadBooking()
    }
  }, [id, booking])

  useEffect(() => {
    if (showConfetti) {
      const timer = setTimeout(() => setShowConfetti(false), 4000)
      return () => clearTimeout(timer)
    }
  }, [showConfetti])

  const handleWhatsApp = () => {
    const message = `Hello! I have a booking with reference ${referenceNumber}. I would like to confirm my reservation for ${pkg?.title || booking?.packageName}.`
    window.open(whatsappLink('212600000000', message), '_blank')
  }

  const handlePrint = () => window.print()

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

  return (
    <>
      <Helmet>
        <title>Booking Confirmed | Marrakech Montgolfière</title>
      </Helmet>

      {/* Confetti Particles */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {[...Array(40)].map((_, i) => (
            <motion.div
              key={i}
              initial={{
                opacity: 1,
                x: Math.random() * window.innerWidth,
                y: -20,
                rotate: 0,
              }}
              animate={{
                opacity: 0,
                y: window.innerHeight + 100,
                rotate: 720,
              }}
              transition={{
                duration: 3 + Math.random() * 2,
                delay: Math.random() * 0.5,
                ease: 'easeIn',
              }}
              className={`absolute w-3 h-3 rounded-sm ${
                ['bg-gold-400', 'bg-gold-500', 'bg-desert-400', 'bg-white', 'bg-gold-300'][i % 5]
              }`}
            />
          ))}
        </div>
      )}

      <div className="min-h-screen bg-dark-950 py-12 md:py-20 px-4">
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="text-center mb-10"
          >
            {/* Success Animation */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="w-24 h-24 rounded-full gold-gradient flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-gold-500/30"
            >
              <FaCheckCircle className="w-12 h-12 text-dark-950" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-4xl md:text-5xl font-playfair font-bold gold-text mb-4"
            >
              Booking Confirmed!
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="text-xl text-gray-300"
            >
              Thank you for choosing Marrakech Montgolfière
            </motion.p>
          </motion.div>

          {/* Reference Number */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="text-center mb-10"
          >
            <p className="text-gray-500 text-sm uppercase tracking-wider mb-2">Reference Number</p>
            <div className="inline-block bg-dark-800 border border-gold-500/30 rounded-2xl px-8 py-4">
              <span className="text-2xl md:text-3xl font-mono font-bold gold-text tracking-wider">
                {referenceNumber}
              </span>
            </div>
            <p className="text-gray-500 text-xs mt-3">
              Please save this reference number for your records.
            </p>
          </motion.div>

          {/* Booking Summary */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1 }}
            className="luxury-card p-6 md:p-8 mb-8"
          >
            <h2 className="text-xl font-playfair font-bold text-white mb-6 flex items-center gap-2">
              <FaStar className="text-gold-400 w-5 h-5" />
              Booking Summary
            </h2>

            <div className="space-y-4">
              {booking?.packageName && (
                <div className="flex items-center gap-4 p-4 bg-dark-900/50 rounded-xl">
                  <FaStar className="text-gold-400 w-5 h-5 flex-shrink-0" />
                  <div>
                    <p className="text-gray-400 text-xs uppercase tracking-wider">Package</p>
                    <p className="text-white font-semibold">{booking.packageName}</p>
                  </div>
                </div>
              )}

              {(booking?.date || booking?.time) && (
                <div className="flex items-center gap-4 p-4 bg-dark-900/50 rounded-xl">
                  <FaCalendarAlt className="text-gold-400 w-5 h-5 flex-shrink-0" />
                  <div>
                    <p className="text-gray-400 text-xs uppercase tracking-wider">Date & Time</p>
                    <p className="text-white font-semibold">
                      {booking.date ? format(new Date(booking.date), 'MMMM dd, yyyy') : 'TBD'}
                      {booking.time && ` at ${booking.time}`}
                    </p>
                  </div>
                </div>
              )}

              {(booking?.adults || booking?.children) && (
                <div className="flex items-center gap-4 p-4 bg-dark-900/50 rounded-xl">
                  <FaUsers className="text-gold-400 w-5 h-5 flex-shrink-0" />
                  <div>
                    <p className="text-gray-400 text-xs uppercase tracking-wider">Guests</p>
                    <p className="text-white font-semibold">
                      {booking.adults} Adult{booking.adults !== 1 ? 's' : ''}
                      {booking.children > 0 && `, ${booking.children} Child${booking.children !== 1 ? 'ren' : ''}`}
                    </p>
                  </div>
                </div>
              )}

              {booking?.name && (
                <div className="flex items-center gap-4 p-4 bg-dark-900/50 rounded-xl">
                  <FaUser className="text-gold-400 w-5 h-5 flex-shrink-0" />
                  <div>
                    <p className="text-gray-400 text-xs uppercase tracking-wider">Guest Name</p>
                    <p className="text-white font-semibold">{booking.name}</p>
                  </div>
                </div>
              )}

              {booking?.hotel && (
                <div className="flex items-center gap-4 p-4 bg-dark-900/50 rounded-xl">
                  <FaHotel className="text-gold-400 w-5 h-5 flex-shrink-0" />
                  <div>
                    <p className="text-gray-400 text-xs uppercase tracking-wider">Hotel</p>
                    <p className="text-white font-semibold">{booking.hotel}</p>
                  </div>
                </div>
              )}

              {booking?.notes && (
                <div className="flex items-center gap-4 p-4 bg-dark-900/50 rounded-xl">
                  <FaPen className="text-gold-400 w-5 h-5 flex-shrink-0" />
                  <div>
                    <p className="text-gray-400 text-xs uppercase tracking-wider">Special Requests</p>
                    <p className="text-white font-semibold">{booking.notes}</p>
                  </div>
                </div>
              )}

              {booking?.totalPrice && (
                <div className="flex items-center justify-between p-4 bg-gold-500/5 border border-gold-500/20 rounded-xl">
                  <span className="text-gray-400 text-sm">Total</span>
                  <span className="text-2xl font-playfair font-bold gold-text">
                    {formatPrice(booking.totalPrice)}
                  </span>
                </div>
              )}
            </div>
          </motion.div>

          {/* Next Steps */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
            className="luxury-card p-6 md:p-8 mb-8"
          >
            <h2 className="text-xl font-playfair font-bold text-white mb-4">What Happens Next?</h2>
            <div className="space-y-4">
              {[
                { step: 1, text: 'We will send a confirmation email with your booking details within 1 hour.' },
                { step: 2, text: 'Our team will contact you 24 hours before your flight to confirm the exact pickup time.' },
                { step: 3, text: 'On the day, we will pick you up from your hotel and take you on an unforgettable journey.' },
              ].map((item) => (
                <div key={item.step} className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-full gold-gradient flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-dark-950 font-bold text-xs">{item.step}</span>
                  </div>
                  <p className="text-gray-400 text-sm">{item.text}</p>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.4 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <button
              onClick={handleWhatsApp}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              <FaWhatsapp className="w-5 h-5" />
              Confirm via WhatsApp
            </button>
            <button
              onClick={handlePrint}
              className="btn-dark flex items-center justify-center gap-2 flex-1"
            >
              <FaPrint className="w-4 h-4" />
              Print Summary
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.6 }}
            className="mt-6 text-center"
          >
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-gray-400 hover:text-gold-400 transition-colors text-sm"
            >
              <FaHome className="w-4 h-4" />
              {t('common.backToHome')}
            </Link>
          </motion.div>

          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.8 }}
            className="mt-12 text-center"
          >
            <p className="text-gray-500 text-sm mb-3">Need help? Contact us</p>
            <div className="flex items-center justify-center gap-6 text-sm text-gray-400">
              <a href="tel:+212600000000" className="flex items-center gap-2 hover:text-gold-400 transition-colors">
                <FaPhone className="w-3 h-3" /> +212 6XX XXX XXX
              </a>
              <a href="mailto:info@marrakechmontgolfiere.com" className="flex items-center gap-2 hover:text-gold-400 transition-colors">
                <FaEnvelope className="w-3 h-3" /> info@marrakechmontgolfiere.com
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </>
  )
}

export default BookingConfirm
