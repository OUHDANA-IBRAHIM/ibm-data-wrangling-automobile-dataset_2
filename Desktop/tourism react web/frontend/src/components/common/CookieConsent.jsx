import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

function CookieConsent() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const consent = localStorage.getItem('cookie-consent')
    if (!consent) setTimeout(() => setShow(true), 2000)
  }, [])

  const accept = () => {
    localStorage.setItem('cookie-consent', 'true')
    setShow(false)
  }

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-24 right-6 z-40 max-w-sm bg-[#111]/90 backdrop-blur-xl border border-[#222] rounded-2xl p-5 shadow-2xl"
        >
          <h4 className="text-[#FAF5EF] font-medium mb-2 text-sm">Cookie Consent</h4>
          <p className="text-[#8A8075] text-xs mb-4 leading-relaxed">
            We use cookies to enhance your experience. By continuing you agree to our use of cookies.
          </p>
          <div className="flex gap-3">
            <button onClick={accept} className="btn-luxury text-[10px] flex-1 py-2.5">Accept</button>
            <button onClick={() => setShow(false)} className="btn-outline text-[10px] py-2.5">Decline</button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default CookieConsent
