import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, Pagination } from 'swiper/modules'
import { HiClock, HiUser, HiStar, HiCheck } from 'react-icons/hi'
import { FiArrowRight } from 'react-icons/fi'
import 'swiper/css'
import 'swiper/css/pagination'

const packages = [
  {
    slug: 'classic-30',
    nameKey: 'packages.classic30',
    price: 180,
    duration: '30 min',
    capacity: '2-6',
    rating: 4.8,
    badge: 'Popular',
    features: ['Hotel pickup & drop-off', '30-min balloon flight', 'Traditional breakfast', 'Flight certificate'],
    gradient: 'from-[#C9A84C]/15',
  },
  {
    slug: 'vip',
    nameKey: 'packages.vip',
    price: 350,
    duration: '60 min',
    capacity: '2-4',
    rating: 4.9,
    badge: 'Premium',
    features: ['Private VIP transfer', '60-min balloon flight', 'Champagne breakfast', 'Professional photos', 'Flight certificate'],
    gradient: 'from-[#E07A3C]/15',
  },
  {
    slug: 'royal',
    nameKey: 'packages.royal',
    price: 590,
    duration: '90 min',
    capacity: '2-3',
    rating: 5.0,
    badge: 'Luxury',
    features: ['Luxury car transfer', '90-min extended flight', 'Gourmet champagne brunch', 'Professional video & photos', 'Commemorative gift', 'VIP treatment'],
    gradient: 'from-[#C86733]/20',
  },
]

const PackageCard = ({ pkg, index, content }) => {
  const { t } = useTranslation()

  return (
    <motion.div
      initial={{ opacity: 0, y: 60 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ delay: index * 0.15, duration: 0.6 }}
      className="group relative"
    >
      <div className={`absolute inset-0 bg-gradient-to-b ${pkg.gradient} to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
      <div className="relative card-luxury p-6 md:p-8 h-full flex flex-col">
        <div className="flex items-start justify-between mb-6">
          <span className={`inline-block px-3 py-1 text-[10px] uppercase tracking-widest rounded-full font-medium ${
            pkg.badge === 'Luxury' ? 'bg-[#C86733]/20 text-[#E8D5C4] border border-[#C86733]/30' :
            pkg.badge === 'Premium' ? 'bg-[#E07A3C]/20 text-[#E8D5C4] border border-[#E07A3C]/30' :
            'bg-white/[0.05] text-[#8A8075] border border-white/10'}`}
          >
            {pkg.badge}
          </span>
          <div className="flex items-center gap-1 text-[#C4A27A]">
            <HiStar className="w-4 h-4" />
            <span className="text-sm font-medium">{pkg.rating}</span>
          </div>
        </div>

        <h3 className="text-xl md:text-2xl font-display font-bold text-[#FAF5EF] group-hover:text-[#E8D5C4] transition-colors duration-300">
          {pkg.nameKey ? t(pkg.nameKey) : pkg.title}
        </h3>

        <div className="flex items-center gap-4 mt-4 text-sm text-[#8A8075]">
          <span className="flex items-center gap-1.5">
            <HiClock className="w-4 h-4 text-[#C4A27A]" />
            {pkg.duration}
          </span>
          <span className="flex items-center gap-1.5">
            <HiUser className="w-4 h-4 text-[#C4A27A]" />
            Up to {pkg.capacity}
          </span>
        </div>

        <div className="mt-6 space-y-3 flex-1">
          {pkg.features.map((feature, i) => (
            <div key={i} className="flex items-start gap-3">
              <HiCheck className="w-4 h-4 text-[#C4A27A] mt-0.5 shrink-0" />
              <span className="text-sm text-[#8A8075]">{feature}</span>
            </div>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t border-white/[0.05]">
          <div className="flex items-end justify-between mb-4">
            <div>
              <span className="text-sm text-[#605040]">{t('packages.from')}</span>
              <div className="text-2xl md:text-3xl font-bold text-gradient-terracotta">
                ${pkg.price}
                <span className="text-sm text-[#605040] font-normal">/person</span>
              </div>
            </div>
          </div>
          <Link to={`/packages/${pkg.slug}`} className="btn-luxury text-xs block w-full text-center py-3">
            {t('packages.book')}
          </Link>
        </div>
      </div>
    </motion.div>
  )
}

const PopularPackages = ({ packages: apiPackages, content = {} }) => {
  const { t } = useTranslation()
  const displayPackages = apiPackages ? apiPackages.map((p, i) => ({
    slug: p.slug,
    nameKey: null,
    title: p.title,
    price: p.sale_price || p.price,
    duration: p.duration,
    capacity: `Up to ${p.max_participants}`,
    rating: 4.8,
    badge: p.is_featured ? (i === 0 ? 'Popular' : i === 1 ? 'Premium' : 'Luxury') : null,
    features: (p.features || []).map(f => typeof f === 'string' ? f : f.feature),
    gradient: ['from-[#C9A84C]/15', 'from-[#E07A3C]/15', 'from-[#C86733]/20'][i] || 'from-[#C9A84C]/15',
    image: p.images?.[0]?.image_url,
  })) : packages

  return (
    <section className="relative py-24 md:py-32 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0A] via-[#0D0C0A]/50 to-[#0A0A0A]" />
      <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="section-label">{content.packages_title || t('packages.title')}</span>
          <h2 className="section-title mt-4">{content.packages_subtitle || t('packages.subtitle')}</h2>
          <div className="divider-luxury mx-auto mt-6" />
        </motion.div>

        <div className="hidden lg:grid lg:grid-cols-3 gap-8">
          {displayPackages.map((pkg, index) => (
            <PackageCard key={pkg.slug} pkg={pkg} index={index} />
          ))}
        </div>

        <div className="lg:hidden">
          <Swiper
            modules={[Autoplay, Pagination]}
            spaceBetween={20}
            slidesPerView={1.1}
            centeredSlides
            autoplay={{ delay: 4000, disableOnInteraction: false }}
            pagination={{ clickable: true }}
            breakpoints={{ 640: { slidesPerView: 1.3 }, 768: { slidesPerView: 1.5 } }}
          >
            {displayPackages.map((pkg, index) => (
              <SwiperSlide key={pkg.slug} className="pb-12">
                <PackageCard pkg={pkg} index={index} />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="text-center mt-12"
        >
          <Link to="/packages" className="btn-outline inline-flex items-center gap-2">
            {t('common.viewMore')} <FiArrowRight className="w-3.5 h-3.5" />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}

export default PopularPackages
