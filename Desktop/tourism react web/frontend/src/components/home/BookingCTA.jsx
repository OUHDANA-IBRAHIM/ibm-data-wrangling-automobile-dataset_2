import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiArrowRight } from 'react-icons/fi'

const BookingCTA = ({ content = {} }) => {
  const { t } = useTranslation()

  return (
    <section className="relative py-24 md:py-32 overflow-hidden bg-orange-500">
      <div className="absolute inset-0 bg-gradient-to-r from-orange-500 via-orange-400 to-amber-400 opacity-90" />
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80')] bg-cover bg-center opacity-10" />

      <div className="relative max-w-3xl mx-auto px-6 text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.7 }}>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-display font-bold text-white leading-tight">
            {content.cta_title || t('booking.cta_title')}
          </h2>
          <p className="mt-5 text-lg text-white/90 max-w-xl mx-auto font-light">
            {content.cta_text || t('booking.cta_text')}
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/booking" className="inline-flex items-center gap-2 bg-white text-orange-600 font-semibold px-8 py-4 rounded-full hover:bg-gray-50 transition-all shadow-lg">
              {t('booking.cta_button')} <FiArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/contact" className="inline-flex items-center gap-2 border-2 border-white/50 text-white font-medium px-8 py-4 rounded-full hover:bg-white/10 transition-all">
              {t('booking.cta_contact')}
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default BookingCTA
