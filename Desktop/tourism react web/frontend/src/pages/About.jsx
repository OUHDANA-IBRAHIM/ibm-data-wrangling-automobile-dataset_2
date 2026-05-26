import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import {
  FaAward, FaShieldAlt, FaUsers, FaRocket, FaEye,
  FaHeart, FaStar, FaCheckCircle, FaQuoteRight,
  FaCalendarCheck, FaGlobeAfrica, FaUserTie,
} from 'react-icons/fa'
import { useScrollAnimation, fadeInUp, fadeInLeft, fadeInRight, staggerContainer, scaleUp } from '../hooks/useScrollAnimation'
import { teamAPI } from '../services/api'
import { getImageUrl } from '../utils/helpers'
import { usePageContent } from '../hooks/usePageContent'

const statsData = [
  { icon: FaRocket, value: 15000, suffix: '+', key: 'flights' },
  { icon: FaUsers, value: 85000, suffix: '+', key: 'guests' },
  { icon: FaAward, value: 18, suffix: '+', key: 'years' },
  { icon: FaStar, value: 4.9, suffix: '/5', key: 'reviews' },
]


const timelineEvents = [
  { year: 2008, title: 'Founded', description: 'Marrakech Montgolfière launched with a single balloon and a dream.' },
  { year: 2010, title: 'First 1000 Guests', description: 'Celebrated our 1000th guest with a champagne toast over the Atlas Mountains.' },
  { year: 2013, title: 'Safety Certification', description: 'Achieved international safety certification from the Balloon Federation.' },
  { year: 2015, title: 'Fleet Expansion', description: 'Expanded to 5 balloons, including our luxury VIP basket.' },
  { year: 2018, title: '10 Year Anniversary', description: 'Celebrated a decade of excellence with 40,000 happy guests.' },
  { year: 2020, title: 'Premium Experiences', description: 'Launched our Royal and Romantic packages for discerning travelers.' },
  { year: 2023, title: 'Sustainability Initiative', description: 'Became carbon-neutral with reforestation programs across Morocco.' },
  { year: 2025, title: 'Global Recognition', description: 'Voted #1 Balloon Experience in Africa by Travel+Leisure.' },
]

const certifications = [
  { name: 'International Balloon Federation', icon: FaGlobeAfrica },
  { name: 'Moroccan Civil Aviation Authority', icon: FaShieldAlt },
  { name: 'ISO 9001:2015 Certified', icon: FaCheckCircle },
  { name: 'TripAdvisor Travelers Choice', icon: FaAward },
  { name: 'Safety Management System Approved', icon: FaShieldAlt },
  { name: 'Green Tourism Certified', icon: FaHeart },
]

function StatCounter({ value, suffix, label, icon: Icon, duration = 2 }) {
  const [count, setCount] = useState(0)
  const { ref, controls } = useScrollAnimation()

  useEffect(() => {
    if (controls === 'visible') {
      let start = 0
      const end = Math.floor(value)
      const increment = end / (duration * 60)
      const timer = setInterval(() => {
        start += increment
        if (start >= end) {
          setCount(end)
          clearInterval(timer)
        } else {
          setCount(Math.floor(start))
        }
      }, 1000 / 60)
      return () => clearInterval(timer)
    }
  }, [controls, value, duration])

  return (
    <motion.div
      ref={ref}
      variants={scaleUp}
      initial="hidden"
      animate={controls}
      className="text-center"
    >
      <Icon className="w-8 h-8 text-gold-400 mx-auto mb-3" />
      <div className="text-4xl md:text-5xl font-playfair font-bold gold-text mb-1">
        {count}{suffix}
      </div>
      <div className="text-gray-400 uppercase tracking-widest text-xs">{label}</div>
    </motion.div>
  )
}

function TeamCard({ member, index }) {
  const { ref, controls } = useScrollAnimation()
  return (
    <motion.div
      ref={ref}
      variants={fadeInUp}
      initial="hidden"
      animate={controls}
      custom={index}
      className="luxury-card p-6 text-center group cursor-pointer"
    >
      <div className="relative w-32 h-32 mx-auto mb-5 rounded-full overflow-hidden border-2 border-gold-500/30 group-hover:border-gold-500 transition-all duration-500">
        <img
          src={getImageUrl(member.image)}
          alt={member.name}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>
      <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <FaQuoteRight className="text-gold-400/30 w-6 h-6" />
      </div>
      <h3 className="text-xl font-playfair font-bold text-white mb-1">{member.name}</h3>
      <p className="text-gold-400 text-sm font-medium mb-3">{member.role}</p>
      <p className="text-gray-400 text-sm leading-relaxed">{member.bio}</p>
    </motion.div>
  )
}

function TimelineEvent({ event, index }) {
  const { ref, controls } = useScrollAnimation()
  const isLeft = index % 2 === 0
  const VariantComponent = isLeft ? fadeInLeft : fadeInRight

  return (
    <motion.div
      ref={ref}
      variants={VariantComponent}
      initial="hidden"
      animate={controls}
      className={`flex items-center gap-6 md:gap-12 ${isLeft ? 'md:flex-row' : 'md:flex-row-reverse'}`}
    >
      <div className={`flex-1 ${isLeft ? 'text-right' : 'text-left'} hidden md:block`}>
        {isLeft ? (
          <>
            <h3 className="text-2xl font-playfair font-bold gold-text">{event.title}</h3>
            <p className="text-gray-400 mt-2">{event.description}</p>
          </>
        ) : null}
      </div>
      <div className="relative flex-shrink-0">
        <div className="w-14 h-14 rounded-full gold-gradient flex items-center justify-center shadow-lg shadow-gold-500/30 z-10 relative">
          <span className="text-dark-950 font-bold text-sm">{event.year}</span>
        </div>
        <div className="absolute top-14 left-1/2 -translate-x-1/2 w-0.5 h-full bg-gradient-to-b from-gold-500/50 to-transparent" />
      </div>
      <div className={`flex-1 ${isLeft ? 'text-left' : 'text-right'} hidden md:block`}>
        {!isLeft ? (
          <>
            <h3 className="text-2xl font-playfair font-bold gold-text">{event.title}</h3>
            <p className="text-gray-400 mt-2">{event.description}</p>
          </>
        ) : null}
      </div>
      <div className="md:hidden flex-1">
        <h3 className="text-lg font-playfair font-bold gold-text">{event.title}</h3>
        <p className="text-gray-400 text-sm mt-1">{event.description}</p>
      </div>
    </motion.div>
  )
}

function About() {
  const { t } = useTranslation()
  const [team, setTeam] = useState([])
  const [loading, setLoading] = useState(true)
  const heroRef = useScrollAnimation()
  const storyRef = useScrollAnimation()
  const missionRef = useScrollAnimation()
  const statsRef = useScrollAnimation()
  const certRef = useScrollAnimation()
  const content = usePageContent('about')

  useEffect(() => {
    const loadTeam = async () => {
      try {
        const { data } = await teamAPI.getAll()
        setTeam((Array.isArray(data) ? data : data?.items || []).map(item => ({
          name: item.name,
          role: item.position,
          image: item.photo_url,
          bio: item.bio,
        })))
      } catch {
        setTeam([])
      } finally {
        setLoading(false)
      }
    }
    loadTeam()
  }, [])

  return (
    <>
      <Helmet>
        <title>{t('about.title')} | Marrakech Montgolfière</title>
        <meta name="description" content={t('about.description')} />
      </Helmet>

      {/* Hero */}
      <section className="relative min-h-[60vh] md:min-h-[70vh] flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-fixed"
          style={{ backgroundImage: `url(${content.hero_bg || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80'})` }}
        />
        <div className="absolute inset-0 bg-gradient-dark" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-dark-950" />
        <motion.div
          ref={heroRef.ref}
          variants={fadeInUp}
          initial="hidden"
          animate={heroRef.controls}
          className="relative z-10 text-center max-w-4xl px-4"
        >
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-playfair font-bold gold-text mb-6 text-shadow-lg">
            {t('about.title')}
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 font-light max-w-2xl mx-auto">
            {t('about.subtitle')}
          </p>
          <div className="w-24 h-1 gold-gradient mx-auto mt-8 rounded-full" />
        </motion.div>
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="w-6 h-10 border-2 border-gold-500/50 rounded-full flex justify-center pt-2">
            <div className="w-1 h-2 bg-gold-400 rounded-full" />
          </div>
        </motion.div>
      </section>

      {/* Story */}
      <section className="py-20 md:py-32 px-4 bg-dark-950">
        <div className="max-w-6xl mx-auto">
          <motion.div
            ref={storyRef.ref}
            variants={staggerContainer}
            initial="hidden"
            animate={storyRef.controls}
            className="grid md:grid-cols-2 gap-12 items-center"
          >
            <motion.div variants={fadeInLeft} className="relative">
              <div className="aspect-[4/5] rounded-2xl overflow-hidden">
                <img
                  src={content.story_image || 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800&q=80'}
                  alt="Marrakech balloon story"
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="absolute -bottom-6 -right-6 w-40 h-40 gold-gradient rounded-2xl hidden md:flex items-center justify-center">
                <div className="text-center text-dark-950">
                  <span className="text-3xl font-bold font-playfair">18+</span>
                  <span className="block text-sm font-medium">Years</span>
                </div>
              </div>
            </motion.div>
            <motion.div variants={fadeInRight}>
              <span className="text-gold-400 uppercase tracking-[0.2em] text-sm font-medium">{content.story_title || t('about.subtitle')}</span>
              <h2 className="section-title mt-3 mb-6">
                {content.story_title || t('about.subtitle')}
              </h2>
              <p className="text-gray-400 leading-relaxed text-lg mb-6">
                {t('about.description')}
              </p>
              <p className="text-gray-500 leading-relaxed">
                {content.story_text || "What began as a passion for aviation and Morocco's breathtaking landscapes has grown into Marrakech's most prestigious balloon experience."}
              </p>
              <Link to="/packages" className="btn-primary inline-flex items-center gap-2 mt-8">
                Explore Our Packages
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 md:py-32 px-4 bg-dark-900">
        <div className="max-w-6xl mx-auto">
          <motion.div
            ref={missionRef.ref}
            variants={staggerContainer}
            initial="hidden"
            animate={missionRef.controls}
            className="grid md:grid-cols-2 gap-8"
          >
            <motion.div variants={fadeInUp} className="luxury-card p-8 md:p-10 text-center group hover:border-gold-500/50">
              <div className="w-16 h-16 rounded-full gold-gradient flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <FaRocket className="w-7 h-7 text-dark-950" />
              </div>
              <h3 className="text-2xl font-playfair font-bold gold-text mb-4">{t('about.mission')}</h3>
              <p className="text-gray-400 leading-relaxed">
                {content.mission_text || t('about.mission')}
              </p>
            </motion.div>
            <motion.div variants={fadeInUp} className="luxury-card p-8 md:p-10 text-center group hover:border-gold-500/50">
              <div className="w-16 h-16 rounded-full gold-gradient flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <FaEye className="w-7 h-7 text-dark-950" />
              </div>
              <h3 className="text-2xl font-playfair font-bold gold-text mb-4">{t('about.vision')}</h3>
              <p className="text-gray-400 leading-relaxed">
                {content.vision_text || t('about.vision')}
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-fixed bg-center" style={{ backgroundImage: `url(${content.stats_bg || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80'})` }} />
        <div className="absolute inset-0 bg-dark-950/80 backdrop-blur-sm" />
        <motion.div
          ref={statsRef.ref}
          variants={staggerContainer}
          initial="hidden"
          animate={statsRef.controls}
          className="relative z-10 max-w-5xl mx-auto"
        >
          <h2 className="section-title text-center mb-4">{content.stats_title || 'By the Numbers'}</h2>
          <p className="section-subtitle text-center mb-16">
            A legacy built on trust, passion, and unforgettable experiences
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            {statsData.map((stat) => (
              <StatCounter
                key={stat.key}
                value={stat.value}
                suffix={stat.suffix}
                label={t(`about.stats.${stat.key}`)}
                icon={stat.icon}
              />
            ))}
          </div>
        </motion.div>
      </section>

      {/* Team */}
      <section className="py-20 md:py-32 px-4 bg-dark-950">
        <div className="max-w-6xl mx-auto">
          <motion.div
            ref={heroRef.ref}
            variants={fadeInUp}
            initial="hidden"
            animate={heroRef.controls}
            className="text-center mb-16"
          >
            <span className="text-gold-400 uppercase tracking-[0.2em] text-sm font-medium">{content.team_title || 'Our Team'}</span>
            <h2 className="section-title mt-3 mb-4">{content.team_title || 'Meet the People Behind the Magic'}</h2>
            <p className="section-subtitle">
              {content.team_subtitle || 'A passionate team dedicated to creating your perfect Marrakech experience'}
            </p>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="luxury-card p-6 text-center animate-pulse">
                  <div className="w-32 h-32 mx-auto mb-5 rounded-full bg-dark-700" />
                  <div className="h-5 bg-dark-700 rounded w-3/4 mx-auto mb-2" />
                  <div className="h-4 bg-dark-700 rounded w-1/2 mx-auto mb-3" />
                  <div className="h-3 bg-dark-700 rounded w-full mx-auto" />
                </div>
              ))
            ) : team?.length ? (
              team.map((member, index) => (
                <TeamCard key={member.name} member={member} index={index} />
              ))
            ) : (
              <p className="text-gray-400 col-span-full text-center py-12">No team members available.</p>
            )}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-20 md:py-32 px-4 bg-dark-900">
        <div className="max-w-4xl mx-auto">
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-gold-400 uppercase tracking-[0.2em] text-sm font-medium">Our Journey</span>
            <h2 className="section-title mt-3 mb-4">Experience Timeline</h2>
            <p className="section-subtitle">
              From a single balloon to Morocco's premier balloon experience
            </p>
          </motion.div>
          <div className="space-y-12 md:space-y-0 relative">
            <div className="hidden md:block absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-gold-500/50 via-gold-500/20 to-transparent" />
            {timelineEvents.map((event, index) => (
              <TimelineEvent key={event.year} event={event} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* Safety & Certifications */}
      <section className="py-20 md:py-32 px-4 bg-dark-950">
        <div className="max-w-6xl mx-auto">
          <motion.div
            ref={certRef.ref}
            variants={staggerContainer}
            initial="hidden"
            animate={certRef.controls}
          >
            <motion.div variants={fadeInUp} className="text-center mb-16">
              <FaShieldAlt className="w-10 h-10 text-gold-400 mx-auto mb-4" />
              <span className="text-gold-400 uppercase tracking-[0.2em] text-sm font-medium">Safety First</span>
              <h2 className="section-title mt-3 mb-4">Safety & Certifications</h2>
              <p className="section-subtitle">
                Your safety is our highest priority. We maintain the strictest international standards.
              </p>
            </motion.div>
            <motion.div variants={staggerContainer} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
              {certifications.map((cert) => (
                <motion.div
                  key={cert.name}
                  variants={scaleUp}
                  className="luxury-card p-5 flex items-center gap-4"
                >
                  <cert.icon className="w-8 h-8 text-gold-400 flex-shrink-0" />
                  <span className="text-white font-medium">{cert.name}</span>
                </motion.div>
              ))}
            </motion.div>
            <motion.div variants={fadeInUp} className="bg-dark-800/50 border border-gold-500/20 rounded-2xl p-8 md:p-10">
              <div className="flex flex-col md:flex-row items-start gap-6">
                <FaUserTie className="w-12 h-12 text-gold-400 flex-shrink-0" />
                <div>
                  <h3 className="text-xl font-playfair font-bold text-white mb-2">Meet Our Safety Team</h3>
                  <p className="text-gray-400 leading-relaxed">
                    Our dedicated safety team conducts rigorous pre-flight inspections daily. Every balloon and
                    piece of equipment undergoes meticulous checks. Our pilots hold international certifications
                    and undergo continuous training to ensure your experience is not just magical, but safe.
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-20 md:py-28 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-cover bg-center bg-fixed" style={{ backgroundImage: `url(${content.cta_bg || 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80'})` }} />
        <div className="absolute inset-0 bg-gradient-to-r from-dark-950/90 via-dark-950/70 to-dark-950/90" />
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="relative z-10 text-center max-w-3xl mx-auto"
        >
          <FaCalendarCheck className="w-12 h-12 text-gold-400 mx-auto mb-6" />
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-playfair font-bold text-white mb-6 text-shadow-lg">
            Ready to <span className="gold-text">Soar</span> Above Marrakech?
          </h2>
          <p className="text-lg md:text-xl text-gray-300 mb-10 max-w-2xl mx-auto">
            {content.cta_text || 'Book your luxury hot air balloon experience today and create memories that will last a lifetime.'}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/booking" className="btn-primary text-lg px-10 py-4">
              Book Your Flight
            </Link>
            <Link to="/contact" className="btn-secondary text-lg px-10 py-4">
              Contact Us
            </Link>
          </div>
        </motion.div>
      </section>
    </>
  )
}

export default About
