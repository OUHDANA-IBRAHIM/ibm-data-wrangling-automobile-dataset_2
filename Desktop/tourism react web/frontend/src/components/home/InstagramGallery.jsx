import { motion } from 'framer-motion'
import { FiInstagram } from 'react-icons/fi'

const instagramPosts = [
  { id: 1, alt: 'Sunrise hot air balloon flight over Marrakech', gradient: 'from-[#C9A84C]/30 to-[#E07A3C]/30', likes: '2.5k' },
  { id: 2, alt: 'Balloon over Atlas Mountains', gradient: 'from-[#E07A3C]/30 to-[#D4AD4C]/30', likes: '3.1k' },
  { id: 3, alt: 'Champagne toast after balloon ride', gradient: 'from-[#C9A84C]/30 to-[#C86733]/30', likes: '1.8k' },
  { id: 4, alt: 'Balloon basket preparation', gradient: 'from-[#B8542A]/30 to-[#C9A84C]/30', likes: '2.2k' },
  { id: 5, alt: 'Aerial view of Marrakech medina', gradient: 'from-[#D4AD4C]/30 to-[#C9A84C]/30', likes: '4.5k' },
  { id: 6, alt: 'Balloon team portrait', gradient: 'from-[#C86733]/30 to-[#C9A84C]/30', likes: '1.9k' },
]

const InstagramGallery = () => {
  return (
    <section className="relative py-24 md:py-32 overflow-hidden">
      <div className="absolute inset-0 bg-[#0A0A0A]" />
      <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <FiInstagram className="w-5 h-5 text-[#C4A27A]" />
            <span className="text-xs uppercase tracking-[0.25em] text-[#C4A27A] font-medium">@marrakechballoon</span>
          </div>
          <h2 className="section-title mt-2">Follow Us on Instagram</h2>
          <p className="text-base md:text-lg text-[#8A8075] font-light max-w-xl mx-auto mt-4">Tag us in your photos for a chance to be featured</p>
          <div className="divider-luxury mx-auto mt-6" />
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
          {instagramPosts.map((post, index) => (
            <motion.a
              key={post.id}
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: '-30px' }}
              transition={{ delay: index * 0.08, duration: 0.4 }}
              className="group relative aspect-square overflow-hidden rounded-xl bg-gradient-to-br from-[#1A1815] to-[#2A2620]"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${post.gradient} opacity-60 group-hover:opacity-80 transition-opacity duration-500`} />
              <div className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 gap-2">
                <FiInstagram className="w-8 h-8 text-white drop-shadow-lg" />
                <span className="text-white text-sm font-medium drop-shadow-lg">{post.likes} likes</span>
              </div>
              <div className="absolute inset-0 border border-white/[0.05] rounded-xl group-hover:border-[#D4B896]/20 transition-all duration-500" />
              <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                <span className="text-[10px] text-white/80 truncate">{post.alt}</span>
              </div>
            </motion.a>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="text-center mt-10"
        >
          <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-3 px-8 py-3 border border-[#D4B896]/40 text-[#C4A27A] rounded-full hover:bg-[#D4B896]/5 hover:border-[#D4B896]/60 transition-all duration-300">
            <FiInstagram className="w-4 h-4" />
            <span className="text-sm font-medium">Follow @marrakechballoon</span>
          </a>
        </motion.div>
      </div>
    </section>
  )
}

export default InstagramGallery
