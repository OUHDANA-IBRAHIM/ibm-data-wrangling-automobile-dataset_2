import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiArrowRight, FiImage } from 'react-icons/fi'

const defaultImages = [
  { id: 1, alt: 'Hot air balloon over Atlas Mountains', gradient: 'from-[#C9A84C]/20 to-[#E07A3C]/20', span: 'lg:col-span-2 lg:row-span-2' },
  { id: 2, alt: 'Balloon over desert landscape', gradient: 'from-[#E07A3C]/20 to-[#C86733]/20', span: '' },
  { id: 3, alt: 'Sunrise balloon flight', gradient: 'from-[#D4AD4C]/20 to-[#C9A84C]/20', span: '' },
  { id: 4, alt: 'Balloon over Marrakech medina', gradient: 'from-[#C9A84C]/20 to-[#D4B896]/20', span: 'lg:col-span-2' },
  { id: 5, alt: 'Luxury balloon experience', gradient: 'from-[#C86733]/20 to-[#C9A84C]/20', span: '' },
  { id: 6, alt: 'Balloon team preparing', gradient: 'from-[#B8542A]/20 to-[#C9A84C]/20', span: '' },
]

const GalleryItem = ({ image, index }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.9 }}
    whileInView={{ opacity: 1, scale: 1 }}
    viewport={{ once: true, margin: '-50px' }}
    transition={{ delay: index * 0.1, duration: 0.5 }}
    className={`group relative overflow-hidden rounded-2xl ${image.span || ''}`}
  >
    <div className={`w-full h-full min-h-[200px] sm:min-h-[250px] md:min-h-[300px] bg-gradient-to-br ${image.gradient || 'from-[#C9A84C]/20 to-[#E07A3C]/20'} relative`}>
      {image.src ? (
        <img src={image.src} alt={image.alt} className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
      ) : null}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/80 via-[#0A0A0A]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      {!image.src && (
        <div className="absolute inset-0 flex items-center justify-center">
          <FiImage className="w-12 h-12 text-white/10 group-hover:text-[#C4A27A]/50 transition-all duration-500 group-hover:scale-110" />
        </div>
      )}
      <div className="absolute inset-0 border border-white/[0.05] rounded-2xl group-hover:border-[#D4B896]/20 transition-all duration-500" />
      <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 translate-y-full group-hover:translate-y-0 transition-transform duration-500">
        <p className="text-[#FAF5EF] text-sm font-medium">{image.alt}</p>
      </div>
    </div>
  </motion.div>
)

const GalleryPreview = ({ gallery: apiGallery, content = {} }) => {
  const { t } = useTranslation()
  const galleryImages = apiGallery ? apiGallery.slice(0, 6).map((item, i) => ({
    id: item.id || i,
    alt: item.alt_text || '',
    src: item.image_url,
    gradient: null,
    span: (i === 0 ? 'lg:col-span-2 lg:row-span-2' : i === 3 ? 'lg:col-span-2' : ''),
  })) : defaultImages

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
          <span className="section-label">{t('gallery.title')}</span>
          <h2 className="section-title mt-4">{content.gallery_title || t('gallery.title')}</h2>
          <p className="text-base md:text-lg text-[#8A8075] font-light max-w-2xl mx-auto mt-4">{content.gallery_subtitle || t('gallery.subtitle')}</p>
          <div className="divider-luxury mx-auto mt-6" />
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 auto-rows-[200px] md:auto-rows-[250px]">
          {galleryImages.map((image, index) => (
            <GalleryItem key={image.id} image={image} index={index} />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="text-center mt-12"
        >
          <Link to="/gallery" className="group inline-flex items-center gap-2 text-[#C4A27A] hover:text-[#E8D5C4] transition-colors duration-300 text-sm uppercase tracking-widest">
            {t('gallery.viewAll')} <FiArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-300" />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}

export default GalleryPreview
