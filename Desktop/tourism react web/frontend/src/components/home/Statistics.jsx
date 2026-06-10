import { useState, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, useInView } from 'framer-motion'
import { HiFire, HiUserGroup, HiBadgeCheck, HiStar } from 'react-icons/hi'

const stats = [
  { key: 'years', value: 40, suffix: '+', icon: HiBadgeCheck, labelKey: 'stats.years', highlight: true },
  { key: 'team', value: 24, suffix: '', icon: HiUserGroup, labelKey: 'stats.team' },
  { key: 'balloons', value: 12, suffix: '', icon: HiFire, labelKey: 'stats.balloons' },
  { key: 'guests', value: 15000, suffix: '+', icon: HiStar, labelKey: 'stats.guests' },
]

const Counter = ({ end, duration = 2000, suffix = '' }) => {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-50px' })

  useEffect(() => {
    if (!isInView) return
    let startTime = null
    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3)
    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp
      const elapsed = timestamp - startTime
      const progress = Math.min(elapsed / duration, 1)
      setCount(Math.floor(0 + (end - 0) * easeOutCubic(progress)))
      if (progress < 1) requestAnimationFrame(animate)
    }
    requestAnimationFrame(animate)
  }, [isInView, end, duration])

  return <span ref={ref} className="text-4xl md:text-5xl lg:text-6xl font-bold text-gradient-terracotta">{count.toLocaleString()}{suffix}</span>
}

const Statistics = () => {
  const { t } = useTranslation()

  return (
    <section className="relative py-20 md:py-28 overflow-hidden bg-dark-900">
      <div className="absolute inset-0 bg-gradient-to-b from-dark-950 via-[#0D0C0A] to-dark-900" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(201,168,76,0.04)_0%,_transparent_70%)]" />

      <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.key}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ delay: index * 0.12, duration: 0.5 }}
              className={`text-center group ${stat.highlight ? 'relative' : ''}`}
            >
              {stat.highlight && (
                <div className="absolute -inset-4 bg-orange-50 rounded-2xl border-2 border-orange-200 -z-10" />
              )}
              <div className={`relative mx-auto w-14 h-14 rounded-full flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300 ${stat.highlight ? 'bg-orange-500 shadow-lg shadow-orange-500/30' : 'bg-orange-50'}`}>
                <stat.icon className={`w-6 h-6 ${stat.highlight ? 'text-white' : 'text-orange-500'}`} />
              </div>
              <Counter end={stat.value} suffix={stat.suffix} />
              <p className={`mt-2 text-sm uppercase tracking-wider font-semibold ${stat.highlight ? 'text-orange-600' : 'text-gray-500'}`}>{t(stat.labelKey)}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Statistics
