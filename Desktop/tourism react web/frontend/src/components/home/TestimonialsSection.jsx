import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay, Pagination } from 'swiper/modules'
import { HiStar } from 'react-icons/hi'
import { FiMessageCircle } from 'react-icons/fi'
import 'swiper/css'
import 'swiper/css/pagination'

const testimonials = [
  { name: 'Sarah M.', location: 'London, UK', rating: 5, text: 'An absolutely breathtaking experience! Watching the sunrise over the Atlas Mountains from a hot air balloon was pure magic. The team was incredibly professional and made us feel completely safe.', date: 'March 2024' },
  { name: 'Jean-Pierre D.', location: 'Paris, France', rating: 5, text: 'Une expérience inoubliable ! Le service était exceptionnel du début à la fin. Le petit-déjeuner avec champagne après le vol était la touche parfaite.', date: 'February 2024' },
  { name: 'Ahmed & Fatima', location: 'Dubai, UAE', rating: 5, text: 'We chose the Royal package for our anniversary and it was worth every penny. Private, luxurious, and absolutely romantic. The photos they took are stunning.', date: 'January 2024' },
  { name: 'Emily R.', location: 'New York, USA', rating: 5, text: 'This was the highlight of our Morocco trip! The views of Marrakech from above are something you have to see to believe. Highly recommend the sunrise flight.', date: 'December 2023' },
  { name: 'Carlos M.', location: 'Madrid, Spain', rating: 5, text: 'Professional, safe, and unforgettable. The pilot was incredibly knowledgeable and pointed out all the landmarks. The champagne toast at the end was a lovely touch.', date: 'November 2023' },
  { name: 'Yuki T.', location: 'Tokyo, Japan', rating: 5, text: 'The silence and peacefulness of floating above the desert at sunrise is something I will never forget. A truly magical experience that exceeded all expectations.', date: 'October 2023' },
]

const StarRating = ({ rating }) => (
  <div className="flex gap-1">
    {[...Array(5)].map((_, i) => (
      <HiStar key={i} className={`w-4 h-4 ${i < rating ? 'text-[#C4A27A]' : 'text-[#2A2620]'}`} />
    ))}
  </div>
)

const TestimonialsSection = ({ testimonials: apiTestimonials, content = {} }) => {
  const { t } = useTranslation()
  const displayTestimonials = apiTestimonials ? apiTestimonials.map(t => ({
    name: t.name || t.client_name,
    location: t.location || '',
    rating: t.rating || 5,
    text: t.content || t.text,
    date: t.created_at ? new Date(t.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long' }) : '',
  })) : testimonials

  return (
    <section className="relative py-24 md:py-32 overflow-hidden">
      <div className="absolute inset-0 bg-cover bg-center opacity-15" style={{ backgroundImage: `url(${content.testimonials_bg || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80'})` }} />
      <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-[#C9A84C]/[0.02] to-transparent" />

      <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="section-label">Testimonials</span>
          <h2 className="section-title mt-4">{content.testimonials_title || t('testimonials.title')}</h2>
          <p className="text-base md:text-lg text-[#8A8075] font-light max-w-2xl mx-auto mt-4">{content.testimonials_subtitle || t('testimonials.subtitle')}</p>
          <div className="divider-luxury mx-auto mt-6" />
        </motion.div>

        <Swiper
          modules={[Autoplay, Pagination]}
          spaceBetween={24}
          slidesPerView={1}
          autoplay={{ delay: 5000, disableOnInteraction: false }}
          pagination={{ clickable: true }}
          breakpoints={{ 640: { slidesPerView: 1.5 }, 1024: { slidesPerView: 2.5 }, 1280: { slidesPerView: 3 } }}
          className="pb-14"
        >
          {displayTestimonials.map((testimonial, index) => (
            <SwiperSlide key={index}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05, duration: 0.5 }}
                className="card-luxury p-6 md:p-8 h-full flex flex-col group"
              >
                <div className="flex items-start justify-between mb-6">
                  <StarRating rating={testimonial.rating} />
                  <FiMessageCircle className="w-8 h-8 text-[#C9A84C]/20 group-hover:text-[#C9A84C]/40 transition-colors duration-500" />
                </div>
                <p className="text-[#8A8075] leading-relaxed flex-1 text-sm md:text-base italic">
                  &ldquo;{testimonial.text}&rdquo;
                </p>
                <div className="mt-6 pt-6 border-t border-white/[0.05]">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#C9A84C]/20 to-[#E07A3C]/20 flex items-center justify-center text-[#C4A27A] font-semibold text-lg">
                      {testimonial.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-[#FAF5EF] font-medium text-sm">{testimonial.name}</h4>
                      <p className="text-[#605040] text-xs">{testimonial.location}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  )
}

export default TestimonialsSection
