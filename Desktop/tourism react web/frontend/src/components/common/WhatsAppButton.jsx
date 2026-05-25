import { motion, AnimatePresence } from 'framer-motion'
import { FaWhatsapp } from 'react-icons/fa'
import { useState } from 'react'

const WHATSAPP_NUMBER = '212600000000'

function WhatsAppButton() {
  const [showTooltip, setShowTooltip] = useState(false)

  const handleClick = () => {
    const message = encodeURIComponent('Hello! I am interested in booking a hot air balloon experience in Marrakech.')
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`, '_blank')
  }

  return (
    <div className="fixed bottom-6 right-6 z-40">
      <AnimatePresence>
        {showTooltip && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.8 }}
            className="absolute bottom-20 right-0 bg-[#111] border border-[#222] rounded-xl px-4 py-2 text-sm text-[#E8D5C4] whitespace-nowrap shadow-2xl"
          >
            Chat with us on WhatsApp
            <div className="absolute bottom-0 right-6 translate-y-1/2 rotate-45 w-3 h-3 bg-[#111] border-r border-b border-[#222]" />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        onClick={handleClick}
        className="relative w-14 h-14 bg-[#25D366] rounded-full flex items-center justify-center shadow-lg shadow-[#25D366]/20 hover:shadow-[#25D366]/40 transition-all duration-300 hover:scale-110 active:scale-95"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        <FaWhatsapp className="w-7 h-7 text-white" />
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#C86733] rounded-full flex items-center justify-center text-[9px] font-bold text-white animate-pulse">
          1
        </span>
      </motion.button>
    </div>
  )
}

export default WhatsAppButton
