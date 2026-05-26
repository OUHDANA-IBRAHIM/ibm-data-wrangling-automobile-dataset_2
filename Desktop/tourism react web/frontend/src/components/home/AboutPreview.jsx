import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiArrowRight } from 'react-icons/fi'

const AboutPreview = ({ content = {} }) => {
  const { t } = useTranslation()

  return (
    <section className="relative py-24 md:py-32 overflow-hidden">
      <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-[#C86733]/[0.02] to-transparent" />
      <div className="absolute top-1/2 left-0 w-[600px] h-[600px] bg-[#D4AD4C]/[0.02] rounded-full blur-[120px]" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <motion.div
            initial={{ opacity: 0, x: -60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="relative"
          >
            <div className="relative rounded-2xl overflow-hidden group">
              <div className="aspect-[4/5]">
                <img
                  src={content.about_image || 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800&q=80'}
                  alt="Marrakech balloon experience"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/60 via-transparent to-transparent" />
              <div className="absolute inset-0 border border-white/[0.05] rounded-2xl group-hover:border-[#D4B896]/20 transition-all duration-500" />
            </div>
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="absolute -bottom-6 -right-6 w-32 h-32 md:w-40 md:h-40 rounded-2xl bg-gradient-to-br from-[#C86733] to-[#E07A3C] p-[1px] shadow-2xl"
            >
              <div className="w-full h-full bg-[#1A1815] rounded-2xl flex flex-col items-center justify-center">
                <span className="text-3xl md:text-4xl font-display font-bold text-gradient-terracotta">15+</span>
                <span className="text-xs text-[#8A8075] mt-1">Years</span>
              </div>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }}
            transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <span className="section-label">{t('about.title')}</span>
            <h2 className="section-title mt-4 !text-left">{t('about.subtitle')}</h2>
            <div className="divider-luxury mt-6" />
            <p className="mt-6 text-[#8A8075] leading-relaxed text-base md:text-lg">
              {t('about.description')}
            </p>
            <p className="mt-4 text-[#605040] leading-relaxed">
              {t('about.mission')}
            </p>
            <div className="mt-8 grid grid-cols-2 gap-4">
              {[
                { label: 'Happy Flights', value: '5000+' },
                { label: 'Guests Served', value: '15000+' },
                { label: 'Years Experience', value: '15+' },
                { label: '5-Star Reviews', value: '1000+' },
              ].map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.4 + index * 0.1, duration: 0.5 }}
                  className="card-luxury p-4 text-center"
                >
                  <span className="block text-xl md:text-2xl font-bold text-gradient-terracotta">{stat.value}</span>
                  <span className="block text-xs text-[#605040] mt-1">{stat.label}</span>
                </motion.div>
              ))}
            </div>
            <Link to="/about" className="group inline-flex items-center gap-2 mt-8 text-[#C4A27A] hover:text-[#E8D5C4] transition-colors duration-300 text-sm uppercase tracking-widest">
              Learn More About Us
              <FiArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default AboutPreview
