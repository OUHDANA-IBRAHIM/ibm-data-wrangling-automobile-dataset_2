import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import HeroSection from '../components/home/HeroSection'
import Statistics from '../components/home/Statistics'
import AboutPreview from '../components/home/AboutPreview'
import PopularPackages from '../components/home/PopularPackages'
import BookingCTA from '../components/home/BookingCTA'
import HowItWorks from '../components/home/HowItWorks'
import WhyChooseUs from '../components/home/WhyChooseUs'
import TestimonialsSection from '../components/home/TestimonialsSection'
import GalleryPreview from '../components/home/GalleryPreview'
import FAQSection from '../components/home/FAQSection'
import InstagramGallery from '../components/home/InstagramGallery'
import { packagesAPI, testimonialsAPI, galleryAPI, faqAPI } from '../services/api'
import { usePageContent } from '../hooks/usePageContent'

const Home = () => {
  const [packages, setPackages] = useState(null)
  const [testimonials, setTestimonials] = useState(null)
  const [gallery, setGallery] = useState(null)
  const [faqs, setFaqs] = useState(null)
  const content = usePageContent('home')

  useEffect(() => {
    packagesAPI.getAll({ is_featured: true }).then(({ data }) => setPackages(data.items || data || [])).catch(() => {})
    testimonialsAPI.getAll().then(({ data }) => setTestimonials(data || [])).catch(() => {})
    galleryAPI.getAll().then(({ data }) => setGallery(data || [])).catch(() => {})
    faqAPI.getAll().then(({ data }) => setFaqs(data || [])).catch(() => {})
  }, [])

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <HeroSection content={content} />
      <Statistics />
      <AboutPreview content={content} />
      <PopularPackages packages={packages} content={content} />
      <BookingCTA content={content} />
      <HowItWorks content={content} />
      <WhyChooseUs />
      <TestimonialsSection testimonials={testimonials} content={content} />
      <GalleryPreview gallery={gallery} content={content} />
      <FAQSection faqs={faqs} content={content} />
      <InstagramGallery />
    </motion.main>
  )
}

export default Home
