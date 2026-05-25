import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { HiChevronDown, HiQuestionMarkCircle } from 'react-icons/hi'

const faqs = [
  { question: 'What is the best time of year for a hot air balloon ride in Marrakech?', answer: 'The best time is from October to April when the weather is mild and clear. Morning flights offer the most stable conditions and the most stunning sunrise views over the Atlas Mountains.' },
  { question: 'How long does the entire experience take?', answer: 'The total experience lasts approximately 3-4 hours. This includes hotel pickup, transfer to the launch site, the balloon flight itself (30-90 minutes depending on your package), a traditional breakfast or champagne toast, and the return transfer.' },
  { question: 'Is it safe to fly in a hot air balloon?', answer: 'Absolutely. Safety is our top priority. We operate with certified pilots who have thousands of hours of experience. Our equipment meets international safety standards and undergoes regular maintenance checks. Weather conditions are carefully monitored before every flight.' },
  { question: 'What should I wear for the balloon flight?', answer: 'We recommend comfortable casual clothing and closed-toe shoes. Mornings can be cool, so a light jacket or sweater is advisable. Avoid loose scarves or hats that could fly away. Dressing in layers is ideal as temperatures warm up after sunrise.' },
  { question: 'Can children participate in the balloon ride?', answer: 'Yes, children are welcome! Minimum height requirement is typically 120cm (4 feet). Children must be accompanied by an adult. We offer special family-friendly packages and can accommodate children of all ages who meet the height requirement.' },
  { question: 'What happens if the weather is bad on my booking date?', answer: 'Your safety comes first. If weather conditions are unfavorable, we will reschedule your flight for the next available date or offer a full refund. We monitor conditions closely and make the decision on the morning of your flight.' },
]

const FAQItem = ({ faq, index, isOpen, onToggle }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-30px' }}
    transition={{ delay: index * 0.08, duration: 0.5 }}
    className={`card-luxury overflow-hidden transition-all duration-300 ${isOpen ? 'border-[#D4B896]/30 shadow-[0_0_20px_rgba(201,168,76,0.06)]' : ''}`}
  >
    <button onClick={onToggle} className="w-full flex items-center justify-between p-5 md:p-6 text-left" aria-expanded={isOpen}>
      <div className="flex items-start gap-4 flex-1">
        <HiQuestionMarkCircle className={`w-5 h-5 mt-0.5 shrink-0 transition-colors duration-300 ${isOpen ? 'text-[#C4A27A]' : 'text-[#4A4238]'}`} />
        <span className="text-sm md:text-base text-[#FAF5EF] font-medium pr-4">{faq.question}</span>
      </div>
      <HiChevronDown className={`w-5 h-5 shrink-0 text-[#C4A27A] transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
    </button>
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: 'easeInOut' }}>
          <div className="px-5 md:px-6 pb-5 md:pb-6">
            <div className="pl-9">
              <p className="text-[#8A8075] text-sm md:text-base leading-relaxed">{faq.answer}</p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </motion.div>
)

const FAQSection = ({ faqs: apiFaqs, content = {} }) => {
  const { t } = useTranslation()
  const [openIndex, setOpenIndex] = useState(null)
  const handleToggle = (index) => setOpenIndex(openIndex === index ? null : index)
  const displayFaqs = apiFaqs ? apiFaqs.map(f => ({ question: f.question, answer: f.answer })) : faqs

  return (
    <section className="relative py-24 md:py-32 overflow-hidden">
      <div className="absolute bottom-0 left-0 w-1/3 h-full bg-gradient-to-r from-[#C9A84C]/[0.02] to-transparent" />
      <div className="relative max-w-4xl mx-auto px-6 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="section-label">FAQ</span>
          <h2 className="section-title mt-4">{content.faq_title || t('faq.title')}</h2>
          <p className="text-base md:text-lg text-[#8A8075] font-light max-w-2xl mx-auto mt-4">{content.faq_subtitle || t('faq.subtitle')}</p>
          <div className="divider-luxury mx-auto mt-6" />
        </motion.div>
        <div className="space-y-4">
          {displayFaqs.map((faq, index) => (
            <FAQItem key={index} faq={faq} index={index} isOpen={openIndex === index} onToggle={() => handleToggle(index)} />
          ))}
        </div>
      </div>
    </section>
  )
}

export default FAQSection
