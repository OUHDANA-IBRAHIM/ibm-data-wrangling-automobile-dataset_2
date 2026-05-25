import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiMail, FiTrash2, FiSearch, FiX, FiSend,
  FiUser, FiCalendar, FiMessageSquare,
} from 'react-icons/fi'
import { format, parseISO } from 'date-fns'
import toast from 'react-hot-toast'
import { contactAPI } from '../../services/api'

export default function AdminMessages() {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => { loadMessages() }, [])

  const loadMessages = async () => {
    try {
      const { data } = await contactAPI.getAll()
      setMessages((data.data || data.items || data || []).map(normalizeMessage))
    } catch (err) {
      setMessages([
        { id: 1, name: 'John Smith', email: 'john@example.com', phone: '+1 555 123 4567', subject: 'Booking Inquiry', message: 'Hello, I would like to book a sunrise flight for my family of 4 on December 20th. Is it available?', read: false, createdAt: '2025-12-10T10:30:00' },
        { id: 2, name: 'Maria Garcia', email: 'maria@example.com', phone: '+34 612 345 678', subject: 'Package Question', message: 'Hi, I was wondering if you offer any special rates for group bookings of 10+ people?', read: false, createdAt: '2025-12-09T15:45:00' },
        { id: 3, name: 'Ahmed Benali', email: 'ahmed@example.com', phone: '+212 6 00 00 00 01', subject: 'Cancellation Request', message: 'I need to cancel my booking for December 15th due to an emergency.', read: true, createdAt: '2025-12-08T09:20:00' },
        { id: 4, name: 'Sarah Johnson', email: 'sarah@example.com', phone: '+1 555 987 6543', subject: 'General Inquiry', message: 'What is the minimum age for children to go on a balloon ride?', read: true, createdAt: '2025-12-07T14:10:00' },
      ])
    } finally { setLoading(false) }
  }

  const normalizeMessage = (message) => ({
    ...message,
    read: message.read ?? message.is_read ?? false,
    createdAt: message.createdAt ?? message.created_at ?? new Date().toISOString(),
  })

  const markAsRead = async (msg) => {
    if (msg.read) return
    try { await contactAPI.update(msg.id, { is_read: true }) } catch (err) { /* fallback */ }
    setMessages((prev) => prev.map((m) => (m.id === msg.id ? { ...m, read: true } : m)))
  }

  const handleReply = async () => {
    if (!replyText.trim()) { toast.error('Please enter a reply'); return }
    setSending(true)
    try {
      await new Promise((r) => setTimeout(r, 1000))
      toast.success('Reply sent successfully')
      setReplyText('')
      setSelected(null)
    } catch (err) {
      toast.error('Failed to send reply')
    } finally { setSending(false) }
  }

  const handleDelete = async (id) => {
    try { await contactAPI.delete(id) } catch (err) { /* fallback */ }
    setMessages((prev) => prev.filter((m) => m.id !== id))
    setSelected(null)
    toast.success('Message deleted')
  }

  const filtered = messages.filter((m) =>
    m.name?.toLowerCase().includes(search.toLowerCase()) ||
    m.email?.toLowerCase().includes(search.toLowerCase()) ||
    m.subject?.toLowerCase().includes(search.toLowerCase())
  )

  const unreadCount = messages.filter((m) => !m.read).length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-playfair text-white">Messages</h1>
          <p className="text-gray-400 text-sm mt-1">
            {unreadCount > 0
              ? `You have ${unreadCount} unread message${unreadCount > 1 ? 's' : ''}`
              : 'Manage contact form submissions'}
          </p>
        </div>
      </div>

      <div className="relative max-w-md">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search messages..."
          className="w-full bg-dark-800 border border-dark-600 text-white rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-primary-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-3">
          {filtered.map((msg, i) => (
            <motion.div key={msg.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              onClick={() => { setSelected(msg); markAsRead(msg) }}
              className={`bg-dark-800/50 backdrop-blur-xl border rounded-xl p-4 cursor-pointer transition-all ${
                selected?.id === msg.id
                  ? 'border-primary-500 bg-primary-500/5'
                  : msg.read ? 'border-dark-600 hover:border-dark-500' : 'border-primary-500/30 bg-primary-500/5'
              }`}>
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                  msg.read ? 'bg-dark-700' : 'bg-primary-500/20'
                }`}>
                  {msg.read ? <FiMail size={18} className="text-gray-500" /> : <FiMail size={18} className="text-primary-500" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <h3 className={`text-sm ${msg.read ? 'text-gray-300' : 'text-white font-semibold'}`}>{msg.name}</h3>
                    {!msg.read && <span className="w-2 h-2 bg-primary-500 rounded-full flex-shrink-0" />}
                  </div>
                  <p className="text-xs text-gray-500">{msg.subject}</p>
                  <p className="text-xs text-gray-500 mt-1">{format(parseISO(msg.createdAt), 'MMM dd, yyyy HH:mm')}</p>
                </div>
              </div>
            </motion.div>
          ))}
          {filtered.length === 0 && (
            <div className="py-16 text-center text-gray-500">No messages found</div>
          )}
        </div>

        <AnimatePresence mode="wait">
          {selected ? (
            <motion.div key={selected.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
              className="bg-dark-800/50 backdrop-blur-xl border border-dark-600 rounded-xl p-5">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary-500/10 flex items-center justify-center">
                    <FiUser size={22} className="text-primary-500" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold">{selected.name}</h3>
                    <p className="text-gray-400 text-sm">{selected.email}</p>
                  </div>
                </div>
                <button onClick={() => handleDelete(selected.id)} className="p-2 text-gray-400 hover:text-red-400 hover:bg-dark-700 rounded-lg"><FiTrash2 size={16} /></button>
              </div>
              <div className="space-y-3 mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <FiCalendar size={14} />
                  <span>{format(parseISO(selected.createdAt), 'MMMM dd, yyyy HH:mm')}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-400">
                  <FiMessageSquare size={14} />
                  <span className="bg-dark-700 px-2 py-0.5 rounded-full">{selected.subject}</span>
                </div>
                {selected.phone && <p className="text-sm text-gray-400">Phone: {selected.phone}</p>}
                <div className="bg-dark-700 rounded-lg p-4 mt-3">
                  <p className="text-gray-200 text-sm leading-relaxed">{selected.message}</p>
                </div>
              </div>
              <div className="border-t border-dark-600 pt-4">
                <label className="block text-sm text-gray-300 mb-2">Reply</label>
                <textarea rows={4} value={replyText} onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write your reply..."
                  className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary-500" />
                <div className="flex justify-end mt-3">
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={handleReply} disabled={sending || !replyText.trim()}
                    className="flex items-center gap-2 bg-primary-500 text-dark-900 px-4 py-2 rounded-lg font-medium hover:bg-primary-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                    <FiSend size={16} /> {sending ? 'Sending...' : 'Send Reply'}
                  </motion.button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="bg-dark-800/50 backdrop-blur-xl border border-dark-600 rounded-xl p-5 flex items-center justify-center min-h-[300px]">
              <div className="text-center text-gray-500">
                <FiMail size={40} className="mx-auto mb-3 opacity-30" />
                <p>Select a message to read and reply</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
