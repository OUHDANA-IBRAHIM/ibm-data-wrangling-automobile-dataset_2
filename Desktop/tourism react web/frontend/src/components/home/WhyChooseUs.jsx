import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { HiShieldCheck, HiSparkles } from 'react-icons/hi'
import { FiAward, FiCamera } from 'react-icons/fi'

const features = [
  { key: 'safety', icon: HiShieldCheck, color: 'from-orange-500/5 to-orange-500/10', iconColor: 'text-orange-500', bgColor: 'bg-orange-50' },
  { key: 'luxury', icon: HiSparkles, color: 'from-amber-500/5 to-amber-500/10', iconColor: 'text-amber-500', bgColor: 'bg-amber-50' },
  { key: 'expertise', icon: FiAward, color: 'from-yellow-500/5 to-yellow-500/10', iconColor: 'text-yellow-600', bgColor: 'bg-yellow-50' },
  { key: 'views', icon: FiCamera, color: 'from-orange-500/5 to-orange-500/10', iconColor: 'text-orange-500', bgColor: 'bg-orange-50' },
]

const WhyChooseUs = () => {
  const { t } = useTranslation()

  return (
    <section className="py-24 md:py-32 bg-white">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.6 }} className="text-center mb-16">
          <span className="section-label">Why Choose Us</span>
          <h2 className="section-title mt-3">{t('whyUs.title')}</h2>
          <div className="divider-luxury mx-auto mt-6" />
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <motion.div key={f.key} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.5 }}
              className="group">
              <div className="card-luxury p-6 md:p-8 text-center">
                <div className={`mx-auto w-16 h-16 rounded-2xl ${f.bgColor} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}>
                  <f.icon className={`w-7 h-7 ${f.iconColor}`} />
                </div>
                <h3 className="text-lg font-display font-bold text-gray-900 mb-2">{t(`whyUs.${f.key}`)}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{t(`whyUs.${f.key}Desc`)}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default WhyChooseUs
