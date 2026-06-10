import { motion } from 'framer-motion'
import { FaInstagram } from 'react-icons/fa'

const posts = [
  { id: 1, alt: 'Sunrise balloon over Marrakech', image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=80', likes: '2.5k' },
  { id: 2, alt: 'Balloon over Atlas Mountains', image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=400&q=80', likes: '3.1k' },
  { id: 3, alt: 'Champagne toast after flight', image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=400&q=80', likes: '1.8k' },
  { id: 4, alt: 'Balloon preparation', image: 'https://images.unsplash.com/photo-1572134495508-f2687202b603?w=400&q=80', likes: '2.2k' },
  { id: 5, alt: 'Aerial Marrakech view', image: 'https://images.unsplash.com/photo-1590073242678-70ee3fc28f8e?w=400&q=80', likes: '4.5k' },
  { id: 6, alt: 'Team portrait', image: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=400&q=80', likes: '1.9k' },
]

const InstagramGallery = () => {
  return (
    <section className="py-24 md:py-32 bg-white">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.6 }} className="text-center mb-14">
          <div className="flex items-center justify-center gap-3 mb-4">
            <FaInstagram className="w-5 h-5 text-orange-500" />
            <span className="text-xs uppercase tracking-[0.25em] text-orange-500 font-semibold">@marrakechballoon</span>
          </div>
          <h2 className="section-title">Follow Us on Instagram</h2>
          <p className="section-subtitle text-center mx-auto mt-4">Tag us in your photos for a chance to be featured</p>
          <div className="divider-luxury mx-auto mt-6" />
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {posts.map((post, i) => (
            <motion.a key={post.id} href="https://instagram.com" target="_blank" rel="noopener noreferrer"
              initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
              transition={{ delay: i * 0.06, duration: 0.4 }}
              className="group relative aspect-square overflow-hidden rounded-2xl shadow-sm">
              <img src={post.image} alt={post.alt} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy" />
              <div className="absolute inset-0 bg-orange-500/0 group-hover:bg-orange-500/80 transition-all duration-300 flex flex-col items-center justify-center gap-1">
                <FaInstagram className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                <span className="text-white text-sm font-semibold opacity-0 group-hover:opacity-100 transition-opacity">{post.likes} likes</span>
              </div>
            </motion.a>
          ))}
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ delay: 0.5 }} className="text-center mt-10">
          <a href="https://instagram.com" target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-3 px-8 py-3 border-2 border-gray-200 text-gray-700 rounded-full hover:border-orange-400 hover:text-orange-500 transition-all">
            <FaInstagram className="w-4 h-4" />
            <span className="text-sm font-medium">Follow @marrakechballoon</span>
          </a>
        </motion.div>
      </div>
    </section>
  )
}

export default InstagramGallery
