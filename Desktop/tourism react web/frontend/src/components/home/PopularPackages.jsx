import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, Pagination } from 'swiper/modules'
import { HiClock, HiStar, HiCheck } from 'react-icons/hi'
import { FiArrowRight } from 'react-icons/fi'
import 'swiper/css'
import 'swiper/css/pagination'

const packages = [
  { slug: 'classic-30', nameKey: 'packages.classic30', price: 180, duration: '30 min', capacity: '2-6 guests', rating: 4.8, badge: 'Popular',
    features: ['Hotel pickup & drop-off', '30-min balloon flight', 'Traditional breakfast', 'Flight certificate'] },
  { slug: 'vip', nameKey: 'packages.vip', price: 350, duration: '60 min', capacity: '2-4 guests', rating: 4.9, badge: 'Premium',
    features: ['Private VIP transfer', '60-min balloon flight', 'Champagne breakfast', 'Professional photos', 'Flight certificate'] },
  { slug: 'royal', nameKey: 'packages.royal', price: 590, duration: '90 min', capacity: '2-3 guests', rating: 5.0, badge: 'Luxury',
    features: ['Luxury car transfer', '90-min extended flight', 'Gourmet brunch', 'Video & photos', 'VIP treatment'] },
]

const PackageCard = ({ pkg, index }) => {
  const { t } = useTranslation()
  const badgeColors = {
    Popular: 'bg-orange-100 text-orange-700 border-orange-200',
    Premium: 'bg-amber-100 text-amber-700 border-amber-200',
    Luxury: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ delay: index * 0.12, duration: 0.5 }}
      className="group"
    >
      <div className="card-luxury p-6 md:p-8 h-full flex flex-col">
        <span className="absolute top-4 right-6 text-5xl font-display font-bold text-orange-100">{(index + 1).toString().padStart(2, '0')}</span>
        <div className="flex items-start justify-between mb-5">
          <span className={`inline-block px-3 py-1 text-[10px] uppercase tracking-widest rounded-full font-semibold border ${badgeColors[pkg.badge] || 'bg-gray-100 text-gray-600'}`}>
            {pkg.badge}
          </span>
          <div className="flex items-center gap-1 text-amber-500">
            <HiStar className="w-4 h-4 fill-current" />
            <span className="text-sm font-semibold">{pkg.rating}</span>
          </div>
        </div>
        <h3 className="text-xl md:text-2xl font-display font-bold text-gray-900 mb-2">{t(pkg.nameKey)}</h3>
        <div className="flex items-center gap-4 text-sm text-gray-500 mb-5">
          <span className="flex items-center gap-1.5"><HiClock className="w-4 h-4 text-orange-400" />{pkg.duration}</span>
          <span>{pkg.capacity}</span>
        </div>
        <div className="space-y-2.5 flex-1">
          {pkg.features.map((f, i) => (
            <div key={i} className="flex items-start gap-2.5">
              <HiCheck className="w-4 h-4 text-orange-500 mt-0.5 shrink-0" />
              <span className="text-sm text-gray-600">{f}</span>
            </div>
          ))}
        </div>
        <div className="mt-6 pt-5 border-t border-gray-100 flex items-center justify-between">
          <div>
            <span className="text-xs text-gray-400 uppercase tracking-wider">From</span>
            <div className="text-2xl font-display font-bold text-orange-500">&euro;{pkg.price}</div>
          </div>
          <Link to={`/packages/${pkg.slug}`}
            className="group inline-flex items-center gap-2 bg-orange-500 text-white text-sm font-medium px-5 py-2.5 rounded-full hover:bg-orange-600 transition-all shadow-sm shadow-orange-500/20">
            Book Now <FiArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </motion.div>
  )
}

const PopularPackages = ({ packages: apiPkgs, content = {} }) => {
  const { t } = useTranslation()
  const display = apiPkgs?.length ? apiPkgs.map(p => ({
    slug: p.slug, nameKey: p.title, title: p.title, price: p.price || p.sale_price,
    duration: p.duration, capacity: `Up to ${p.max_participants || 6} guests`,
    rating: 4.9, badge: p.is_featured ? 'Premium' : 'Popular',
    features: Array.isArray(p.includes) ? p.includes : Array.isArray(p.features) ? p.features.map(f => typeof f === 'string' ? f : f.feature) : [],
  })).slice(0, 3) : packages

  return (
    <section className="py-24 md:py-32 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.6 }} className="text-center mb-16">
          <span className="section-label">{content.packages_title || t('packages.title')}</span>
          <h2 className="section-title mt-3">{t('home.choose_experience_title')}</h2>
          <p className="section-subtitle text-center mx-auto mt-4">{content.packages_subtitle || t('home.choose_experience_subtitle')}</p>
          <div className="divider-luxury mx-auto mt-6" />
        </motion.div>

        {display?.length > 0 ? (
          <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
            {display.map((pkg, i) => <PackageCard key={pkg.slug || i} pkg={pkg} index={i} />)}
          </div>
        ) : null}

        <div className="text-center mt-12">
          <Link to="/packages" className="inline-flex items-center gap-2 border-2 border-orange-400 text-orange-600 font-medium px-8 py-3.5 rounded-full hover:bg-orange-50 hover:border-orange-500 transition-all text-sm uppercase tracking-wider">
            View All Packages <FiArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}

export default PopularPackages
