import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { FiCalendar, FiSend, FiAward } from 'react-icons/fi'

const steps = [
  { step: '01', titleKey: 'howItWorks.steps.reservation.title', descriptionKey: 'howItWorks.steps.reservation.description', icon: FiCalendar },
  { step: '02', titleKey: 'howItWorks.steps.service.title', descriptionKey: 'howItWorks.steps.service.description', icon: FiSend },
  { step: '03', titleKey: 'howItWorks.steps.success.title', descriptionKey: 'howItWorks.steps.success.description', icon: FiAward },
]

const HowItWorks = ({ content = {} }) => {
  const { t } = useTranslation()

  return (
    <section className="py-24 md:py-32 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.6 }} className="text-center mb-16">
          <span className="section-label">{content.process_title || t('howItWorks.title')}</span>
          <h2 className="section-title mt-3">{content.process_title || t('howItWorks.title')}</h2>
          <p className="section-subtitle text-center mx-auto mt-4">{content.process_subtitle || t('howItWorks.subtitle')}</p>
          <div className="divider-luxury mx-auto mt-6" />
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 lg:gap-12">
          {steps.map((s, index) => (
            <motion.div key={s.step} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: index * 0.2, duration: 0.6 }}
              className="relative">
              <div className="card-luxury p-8 text-center">
                <span className="text-6xl font-display font-bold text-orange-100 absolute top-4 right-6">{s.step}</span>
                <div className="mx-auto w-16 h-16 rounded-2xl bg-orange-50 flex items-center justify-center mb-5">
                  <s.icon className="w-7 h-7 text-orange-500" />
                </div>
                <h3 className="text-xl font-display font-bold text-gray-900 mb-3">{t(s.titleKey)}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{t(s.descriptionKey)}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default HowItWorks
