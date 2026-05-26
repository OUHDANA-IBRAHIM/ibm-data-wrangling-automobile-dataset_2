import { motion } from 'framer-motion'
import { FaInstagram } from 'react-icons/fa'

const instagramPosts = [
  { id: 1, alt: 'Sunrise hot air balloon flight over Marrakech', image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80', likes: '2.5k' },
  { id: 2, alt: 'Balloon over Atlas Mountains', image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&q=80', likes: '3.1k' },
  { id: 3, alt: 'Champagne toast after balloon ride', image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=600&q=80', likes: '1.8k' },
  { id: 4, alt: 'Balloon basket preparation', image: 'https://images.unsplash.com/photo-1572134495508-f2687202b603?w=600&q=80', likes: '2.2k' },
  { id: 5, alt: 'Aerial view of Marrakech medina', image: 'https://images.unsplash.com/photo-1590073242678-70ee3fc28f8e?w=600&q=80', likes: '4.5k' },
  { id: 6, alt: 'Balloon team portrait', image: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=600&q=80', likes: '1.9k' },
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
            <FaInstagram className="w-5 h-5 text-[#C4A27A]" />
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
              className="group relative aspect-square overflow-hidden rounded-xl"
            >
              <img
                src={post.image}
                alt={post.alt}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black/30 group-hover:bg-black/60 transition-colors duration-500" />
              <div className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 gap-2">
                <FaInstagram className="w-8 h-8 text-white drop-shadow-lg" />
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
            <FaInstagram className="w-4 h-4" />
            <span className="text-sm font-medium">Follow @marrakechballoon</span>
          </a>
        </motion.div>
      </div>
    </section>
  )
}

export default InstagramGallery
