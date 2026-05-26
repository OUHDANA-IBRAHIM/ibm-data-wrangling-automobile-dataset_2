import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiArrowRight } from 'react-icons/fi'

const BookingCTA = ({ content = {} }) => {
  const { t } = useTranslation()

  return (
    <section className="relative py-24 md:py-40 overflow-hidden">
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${content.cta_bg || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80'})` }} />
      <div className="absolute inset-0 bg-[#0A0A0A]/85" />
      <div className="absolute inset-0 bg-gradient-warm opacity-40" />
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#C9A84C]/[0.03] rounded-full blur-[120px]" />
      </div>
      <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#C9A84C]/30 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#C9A84C]/30 to-transparent" />

      <div className="relative max-w-4xl mx-auto px-6 sm:px-8 lg:px-12 text-center">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          <span className="inline-flex items-center gap-2 px-5 py-2 text-[10px] uppercase tracking-[0.25em] text-[#E8D5C4] border border-[#D4B896]/20 rounded-full bg-[#D4B896]/5 backdrop-blur-sm mb-8">
            Book Now
          </span>

          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-bold text-[#FAF5EF] leading-tight">
            Ready for an{' '}
            <span className="text-gradient-terracotta">Unforgettable</span>
            {' '}Experience?
          </h2>

          <p className="mt-6 text-lg md:text-xl text-[#8A8075] max-w-2xl mx-auto font-light">
            Join thousands of happy travelers who have experienced the magic of Marrakech from the sky. Your adventure awaits.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
            <Link to="/booking" className="btn-luxury text-sm sm:text-base px-10 py-4 inline-flex items-center gap-2">
              Book Your Adventure Today <FiArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
            <Link to="/contact" className="btn-outline text-sm sm:text-base px-10 py-4">
              Contact Us
            </Link>
          </div>

          <div className="mt-12 flex items-center justify-center gap-8 text-sm text-[#605040]">
            <span className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D4B896]" />
              Best Price Guarantee
            </span>
            <span className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D4B896]" />
              Free Cancellation
            </span>
            <span className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D4B896]" />
              Secure Booking
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default BookingCTA
