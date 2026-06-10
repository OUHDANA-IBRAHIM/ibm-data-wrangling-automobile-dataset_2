import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { HiPlus, HiMinus } from 'react-icons/hi'

const fallbackFaqs = [
  { question: 'What should I wear?', answer: 'Dress in layers, comfortable closed-toe shoes. Mornings can be cool but warm up quickly.' },
  { question: 'Is it safe?', answer: 'Absolutely. Our pilots have thousands of flight hours and all equipment is regularly inspected.' },
  { question: 'What if weather is bad?', answer: 'We reschedule or provide a full refund. Safety is our top priority.' },
  { question: 'Can children fly?', answer: 'Yes, children over 120cm tall are welcome. Under 12 must be accompanied by an adult.' },
  { question: 'How long is the flight?', answer: 'Flights last 30-90 minutes depending on your package. The full experience is about 3-4 hours.' },
  { question: 'Cancellation policy?', answer: 'Free cancellation up to 48 hours before. Weather cancellations always free.' },
]

const FAQSection = ({ faqs, content = {} }) => {
  const { t } = useTranslation()
  const [openIndex, setOpenIndex] = useState(null)
  const display = faqs?.length ? faqs.map(f => ({ question: f.question, answer: f.answer })) : fallbackFaqs

  return (
    <section className="py-24 md:py-32 bg-white">
      <div className="max-w-3xl mx-auto px-6 sm:px-8 lg:px-12">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ duration: 0.6 }} className="text-center mb-16">
          <span className="section-label">{content.faq_title || t('faq.title')}</span>
          <h2 className="section-title mt-3">{content.faq_title || t('faq.title')}</h2>
          <p className="section-subtitle text-center mx-auto mt-4">{content.faq_subtitle || t('faq.subtitle')}</p>
          <div className="divider-luxury mx-auto mt-6" />
        </motion.div>

        <div className="space-y-3">
          {display.map((faq, i) => (
            <div key={i} className="border border-gray-200 rounded-2xl overflow-hidden transition-all">
              <button onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full flex items-center justify-between p-5 text-left hover:bg-gray-50 transition-colors">
                <span className="font-medium text-gray-900 pr-4">{faq.question}</span>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all ${openIndex === i ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-500'}`}>
                  {openIndex === i ? <HiMinus className="w-4 h-4" /> : <HiPlus className="w-4 h-4" />}
                </div>
              </button>
              <AnimatePresence>
                {openIndex === i && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }} className="overflow-hidden">
                    <p className="px-5 pb-5 text-gray-600 leading-relaxed text-sm">{faq.answer}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default FAQSection
