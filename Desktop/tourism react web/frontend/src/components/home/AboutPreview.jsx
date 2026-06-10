import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiArrowRight } from 'react-icons/fi'

const AboutPreview = ({ content = {} }) => {
  const { t } = useTranslation()

  return (
    <section className="py-24 md:py-32 bg-white">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <motion.div initial={{ opacity: 0, x: -60 }} whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-100px' }} transition={{ duration: 0.8 }} className="relative">
            <div className="relative rounded-3xl overflow-hidden shadow-2xl">
              <div className="aspect-[4/5]">
                <img src={content.about_image || 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800&q=80'}
                  alt="Marrakech balloon experience" className="w-full h-full object-cover" loading="lazy" />
              </div>
            </div>
            <div className="absolute -bottom-8 -right-8 w-36 h-36 rounded-3xl bg-orange-500 shadow-xl flex flex-col items-center justify-center">
              <span className="text-3xl font-display font-bold text-white">15+</span>
              <span className="text-sm text-white/80 font-medium">Years</span>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 60 }} whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.8 }}>
            <span className="section-label">{t('about.title')}</span>
            <h2 className="section-title mt-3 !text-left">{content.story_title || t('about.story_title')}</h2>
            <div className="divider-luxury mt-6" />
            <p className="mt-6 text-gray-600 leading-relaxed text-lg">
              {content.story_text || t('about.story_text')}
            </p>
            <div className="mt-8 grid grid-cols-2 gap-4">
              {[
                { label: t('about.stats.flights'), value: '5000+' },
                { label: t('about.stats.guests'), value: '15000+' },
                { label: t('about.stats.years'), value: '15+' },
                { label: t('about.stats.reviews'), value: '1000+' },
              ].map((stat, i) => (
                <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ delay: 0.4 + i * 0.1, duration: 0.5 }}
                  className="bg-orange-50 rounded-2xl p-5 text-center border border-orange-100">
                  <span className="block text-xl font-display font-bold text-orange-500">{stat.value}</span>
                  <span className="block text-xs text-gray-500 mt-1">{stat.label}</span>
                </motion.div>
              ))}
            </div>
            <Link to="/about" className="group inline-flex items-center gap-2 mt-8 text-orange-600 hover:text-orange-500 font-medium transition-colors">
              {t('about.learn_more')} <FiArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default AboutPreview
