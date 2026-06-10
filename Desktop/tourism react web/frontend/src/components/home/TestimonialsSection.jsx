import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, Pagination } from 'swiper/modules'
import { HiStar } from 'react-icons/hi'
import { FiMessageCircle } from 'react-icons/fi'
import 'swiper/css'
import 'swiper/css/pagination'

const fallbackTestimonials = [
  { name: 'Sarah M.', location: 'London, UK', rating: 5, text: 'An absolutely breathtaking experience! Watching the sunrise over the Atlas Mountains was pure magic. The team was incredibly professional.', date: 'March 2024' },
  { name: 'Jean-Pierre D.', location: 'Paris, France', rating: 5, text: 'Une expérience inoubliable ! Le service était exceptionnel du début à la fin. Le petit-déjeuner après le vol était parfait.', date: 'February 2024' },
  { name: 'Emily R.', location: 'New York, USA', rating: 5, text: 'This was the highlight of our Morocco trip! The views of Marrakech from above are something you have to see to believe.', date: 'December 2023' },
  { name: 'Carlos M.', location: 'Madrid, Spain', rating: 5, text: 'Professional, safe, and unforgettable. The pilot was incredibly knowledgeable. The champagne toast was a lovely touch.', date: 'November 2023' },
]

const StarRating = ({ rating }) => (
  <div className="flex gap-0.5">
    {[...Array(5)].map((_, i) => (
      <HiStar key={i} className={`w-4 h-4 ${i < rating ? 'text-amber-400 fill-current' : 'text-gray-200'}`} />
    ))}
  </div>
)

const TestimonialsSection = ({ testimonials: apiData, content = {} }) => {
  const { t } = useTranslation()
  const display = apiData?.length ? apiData.map(t => ({
    name: t.name || t.client_name, location: t.location || '', rating: t.rating || 5,
    text: t.content || t.text, date: t.created_at ? new Date(t.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long' }) : '',
  })) : fallbackTestimonials

  return (
    <section className="py-24 md:py-32 bg-gray-50 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.6 }} className="text-center mb-16">
          <span className="section-label">Testimonials</span>
          <h2 className="section-title mt-3">{content.testimonials_title || t('testimonials.title')}</h2>
          <p className="section-subtitle text-center mx-auto mt-4">{content.testimonials_subtitle || t('testimonials.subtitle')}</p>
          <div className="divider-luxury mx-auto mt-6" />
        </motion.div>

        <Swiper modules={[Autoplay, Pagination]} spaceBetween={24} slidesPerView={1} autoplay={{ delay: 4000, disableOnInteraction: false }}
          pagination={{ clickable: true }} breakpoints={{ 640: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } }}>
          {display.map((t, i) => (
            <SwiperSlide key={i}>
              <div className="card-luxury p-8 h-full flex flex-col">
                <FiMessageCircle className="w-8 h-8 text-orange-200 mb-4" />
                <p className="text-gray-600 text-sm leading-relaxed flex-1">{t.text}</p>
                <div className="flex items-center justify-between mt-5 pt-4 border-t border-gray-100">
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{t.name}</p>
                    <p className="text-xs text-gray-400">{t.location}</p>
                  </div>
                  <StarRating rating={t.rating} />
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  )
}

export default TestimonialsSection
