import { useState, useEffect } from 'react'
import api from '../services/api'

const defaults = {
  home: {
    hero_title: 'Soar Above the Magic of Marrakech',
    hero_subtitle: 'Experience the ultimate luxury hot air balloon adventure over the Red City',
    hero_cta: 'Book Your Flight',
    hero_bg: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80',
    packages_title: 'Our Premium Packages',
    packages_subtitle: 'Choose your perfect experience from our curated selection',
    testimonials_title: 'What Our Guests Say',
    testimonials_subtitle: 'Read why travelers from around the world choose us',
    gallery_title: 'Captured Moments',
    gallery_subtitle: 'A glimpse into the magic of Marrakech from above',
    faq_title: 'Frequently Asked Questions',
    faq_subtitle: 'Everything you need to know before your flight',
  },
  about: {
    hero_title: 'About Us',
    hero_subtitle: 'Discover the story behind Marrakech\'s premier balloon experience',
    hero_bg: '/images/about-hero.jpg',
    story_title: 'Our Story',
    story_text: 'What began as a passion for aviation and Morocco\'s breathtaking landscapes has grown into Marrakech\'s most prestigious balloon experience.',
    story_image: '/images/about-story.jpg',
    mission_text: 'To provide every guest with an unforgettable aerial experience that combines luxury, safety, and the natural wonder of Marrakech\'s landscapes.',
    vision_text: 'To be the world\'s most beloved hot air balloon experience, setting the global standard for luxury, safety, and environmental stewardship in aerial tourism.',
    stats_title: 'By the Numbers',
    stats_bg: '/images/stats-bg.jpg',
    team_title: 'Meet Our Team',
    team_subtitle: 'The passionate people behind your experience',
    cta_title: 'Ready to Soar Above Marrakech?',
    cta_text: 'Book your luxury hot air balloon experience today and create memories that will last a lifetime.',
    cta_bg: '/images/cta-bg.jpg',
  },
  contact: {
    hero_title: 'Get In Touch',
    hero_subtitle: 'We\'d love to hear from you.',
    hero_bg: '/images/contact-hero.jpg',
    form_title: 'Send Us a Message',
    info_title: 'Contact Information',
  },
  footer: {
    about_text: 'Marrakech Montgolfière offers luxury hot air balloon experiences over the enchanting city of Marrakech.',
    copyright: '© 2025 Marrakech Montgolfière. All rights reserved.',
  },
  packages: {
    hero_title: 'Our Premium Packages',
    hero_subtitle: 'Choose your perfect adventure above the Red City',
    hero_bg: '/images/packages-hero.jpg',
  },
  blog: {
    hero_title: 'Our Blog',
    hero_subtitle: 'Stories, guides, and insights from above Marrakech',
    hero_bg: '/images/blog-hero.jpg',
  },
  gallery: {
    hero_title: 'Gallery',
    hero_subtitle: 'Captured moments from above the Red City',
    hero_bg: '/images/gallery-hero.jpg',
  },
  booking: {
    hero_title: 'Book Your Experience',
    hero_subtitle: 'Reserve your luxury hot air balloon adventure',
    hero_bg: '/images/booking-hero.jpg',
  },
}

export function usePageContent(page) {
  const [content, setContent] = useState(defaults[page] || {})

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/settings/public')
        if (data && typeof data === 'object') {
          const valuesByKey = {}
          for (const [key, value] of Object.entries(data)) {
            if (key.startsWith(`page_${page}_`)) {
              valuesByKey[key.replace(`page_${page}_`, '')] = value ?? ''
            }
          }
          if (Object.keys(valuesByKey).length > 0) {
            setContent((prev) => ({ ...prev, ...valuesByKey }))
          }
        }
      } catch (err) { /* use defaults */ }
    }
    load()
  }, [page])

  return content
}