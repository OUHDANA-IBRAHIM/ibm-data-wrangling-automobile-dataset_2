import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { HiShieldCheck, HiSparkles } from 'react-icons/hi'
import { FiAward, FiCamera } from 'react-icons/fi'

const features = [
  {
    key: 'safety',
    icon: HiShieldCheck,
    gradient: 'from-[#D4B896]/20 to-[#D4B896]/5',
    iconColor: 'text-[#D4B896]',
    accent: '#D4B896',
  },
  {
    key: 'luxury',
    icon: HiSparkles,
    gradient: 'from-[#C9A84C]/20 to-[#C9A84C]/5',
    iconColor: 'text-[#C9A84C]',
    accent: '#C9A84C',
  },
  {
    key: 'expertise',
    icon: FiAward,
    gradient: 'from-[#C86733]/20 to-[#C86733]/5',
    iconColor: 'text-[#C86733]',
    accent: '#C86733',
  },
  {
    key: 'views',
    icon: FiCamera,
    gradient: 'from-[#E07A3C]/20 to-[#E07A3C]/5',
    iconColor: 'text-[#E07A3C]',
    accent: '#E07A3C',
  },
]

const WhyChooseUs = () => {
  const { t } = useTranslation()

  return (
    <section className="relative py-24 md:py-32 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A] via-[#0D0C0A]/30 to-[#0A0A0A]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#C9A84C]/[0.02] rounded-full blur-[150px]" />

      <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="section-label">Why Us</span>
          <h2 className="section-title mt-4">{t('whyUs.title')}</h2>
          <div className="divider-luxury mx-auto mt-6" />
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.key}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ delay: index * 0.15, duration: 0.6 }}
              className="group relative"
            >
              <div className={`absolute inset-0 bg-gradient-to-b ${feature.gradient} rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
              <div className="relative card-luxury p-6 md:p-8 text-center h-full">
                <div className="relative mx-auto w-16 h-16 rounded-xl bg-gradient-to-br from-[#2A2620] to-[#1A1815] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                  <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                  <feature.icon className={`relative w-7 h-7 ${feature.iconColor}`} />
                </div>
                <h3 className="text-lg font-display font-bold text-[#FAF5EF] mb-3 group-hover:text-[#E8D5C4] transition-colors duration-300">
                  {t(`whyUs.${feature.key}`)}
                </h3>
                <p className="text-sm text-[#8A8075] leading-relaxed">
                  {t(`whyUs.${feature.key}Desc`)}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default WhyChooseUs
