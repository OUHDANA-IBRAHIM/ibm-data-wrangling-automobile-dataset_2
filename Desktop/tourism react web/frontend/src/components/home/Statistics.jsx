import { useState, useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, useInView } from 'framer-motion'
import { HiFire, HiUserGroup, HiBadgeCheck, HiStar } from 'react-icons/hi'

const stats = [
  { key: 'flights', value: 5000, suffix: '+', icon: HiFire, label: 'about.stats.flights' },
  { key: 'guests', value: 15000, suffix: '+', icon: HiUserGroup, label: 'about.stats.guests' },
  { key: 'years', value: 15, suffix: '+', icon: HiBadgeCheck, label: 'about.stats.years' },
  { key: 'reviews', value: 1000, suffix: '+', icon: HiStar, label: 'about.stats.reviews' },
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
    <section className="relative py-24 md:py-32 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A] via-[#0D0C0A] to-[#0A0A0A]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(201,168,76,0.04)_0%,_transparent_70%)]" />

      <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="section-label">Our Track Record</span>
          <h2 className="section-title mt-4">By the Numbers</h2>
          <div className="divider-luxury mx-auto mt-6" />
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.key}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ delay: index * 0.15, duration: 0.6 }}
              className="relative group"
            >
              <div className="card-luxury p-6 md:p-8 text-center relative overflow-hidden">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0 h-[1px] bg-gradient-to-r from-[#C86733] to-[#D4AD4C] group-hover:w-full transition-all duration-500" />
                <div className="relative mx-auto w-14 h-14 rounded-full bg-[#C9A84C]/10 flex items-center justify-center mb-6">
                  <stat.icon className="w-6 h-6 text-[#C4A27A]" />
                </div>
                <Counter end={stat.value} suffix={stat.suffix} />
                <p className="mt-2 text-sm text-[#605040] uppercase tracking-wider">{t(stat.label)}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Statistics
