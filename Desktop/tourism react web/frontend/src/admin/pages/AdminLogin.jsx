import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiMail, FiLock, FiEye, FiEyeOff, FiShield } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { login, user } = useAuth()

  if (user) {
    navigate('/admin', { replace: true })
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      toast.success('Welcome back!')
      navigate('/admin', { replace: true })
    } catch (err) {
      let message = 'Invalid credentials'
      if (err.response) {
        message = err.response.data?.detail || err.response.data?.message || message
      } else if (err.code === 'ERR_NETWORK') {
        message = 'Cannot connect to server. Is the backend running?'
      }
      setError(message)
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(200,103,51,0.12)_0%,_transparent_50%),radial-gradient(ellipse_at_bottom_right,_rgba(201,168,76,0.08)_0%,_transparent_50%)]" />
      <div className="absolute top-1/4 left-1/3 w-[500px] h-[500px] bg-[#C86733]/5 rounded-full blur-[120px]" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] }}
        className="relative w-full max-w-md"
      >
        <div className="text-center mb-10">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200, damping: 15 }}
            className="w-16 h-16 rounded-full bg-gradient-to-br from-[#C86733] to-[#E07A3C] flex items-center justify-center mx-auto mb-5 shadow-lg shadow-[#C86733]/20"
          >
            <FiShield className="w-7 h-7 text-white" />
          </motion.div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Admin Access</h1>
          <p className="text-[#B0A090] mt-2 text-sm">Marrakech Balloon Tourism Dashboard</p>
        </div>

        <motion.form
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          onSubmit={handleSubmit}
          className="bg-[#111]/80 backdrop-blur-xl border border-[#222] rounded-2xl p-8 space-y-5 shadow-2xl"
        >
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-sm"
            >
              {error}
            </motion.div>
          )}

          <div>
            <label className="block text-xs uppercase tracking-widest text-[#B0A090] mb-2">Email</label>
            <div className="relative">
              <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#605040]" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#0A0A0A] border border-[#222] text-white rounded-xl pl-11 pr-4 py-3.5 focus:outline-none focus:border-[#C86733] focus:ring-1 focus:ring-[#C86733]/30 transition-all text-sm"
                placeholder="Morocco@gmail.com"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest text-[#B0A090] mb-2">Password</label>
            <div className="relative">
              <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#605040]" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#0A0A0A] border border-[#222] text-white rounded-xl pl-11 pr-12 py-3.5 focus:outline-none focus:border-[#C86733] focus:ring-1 focus:ring-[#C86733]/30 transition-all text-sm"
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#605040] hover:text-[#B0A090] transition-colors"
              >
                {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
              </button>
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-[#C86733] to-[#E07A3C] text-white font-medium py-3.5 rounded-xl hover:shadow-lg hover:shadow-[#C86733]/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm uppercase tracking-wider"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Signing In...
              </span>
            ) : (
              'Sign In'
            )}
          </motion.button>

          <div className="pt-4 border-t border-[#222]">
            <p className="text-center text-xs text-[#605040] uppercase tracking-wider mb-3">Demo Credentials</p>
            <div className="bg-[#0A0A0A] rounded-xl p-3 space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-[#605040]">Email:</span>
                <span className="text-[#E8D5C4] font-mono">Morocco@gmail.com</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[#605040]">Password:</span>
                <span className="text-[#E8D5C4] font-mono">Morocco123</span>
              </div>
            </div>
          </div>
        </motion.form>
      </motion.div>
    </div>
  )
}
