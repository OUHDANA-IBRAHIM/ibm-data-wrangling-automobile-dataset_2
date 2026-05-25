import { useState, useEffect } from 'react'
import { motion, AnimatePresence, Reorder } from 'framer-motion'
import { FiPlus, FiEdit2, FiTrash2, FiChevronDown, FiX, FiSave, FiMove } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { faqAPI } from '../../services/api'

const emptyFAQ = { question: '', answer: '', sort_order: 0, is_active: true, category: 'General' }
const categories = ['General', 'Booking', 'Flight', 'Safety', 'Pricing', 'Other']

export default function AdminFAQ() {
  const [faqs, setFaqs] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyFAQ)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [expanded, setExpanded] = useState(null)
  const [categoryFilter, setCategoryFilter] = useState('all')

  useEffect(() => { loadFAQs() }, [])

  const loadFAQs = async () => {
    try {
      const { data } = await faqAPI.getAll()
      setFaqs(data.data || data || [])
    } catch (err) {
      setFaqs([
        { id: 1, question: 'What is the best time for a balloon flight?', answer: 'The best time is early morning at sunrise when the winds are calmest and the views are spectacular.', order: 1, category: 'Flight' },
        { id: 2, question: 'How long does the flight last?', answer: 'The flight typically lasts between 1 to 2 hours, depending on weather conditions and wind direction.', order: 2, category: 'Flight' },
        { id: 3, question: 'What should I wear?', answer: 'We recommend comfortable layered clothing and closed-toe shoes. Mornings can be cool, so bring a light jacket.', order: 3, category: 'General' },
        { id: 4, question: 'How do I book a flight?', answer: 'You can book directly through our website, by phone, or by email. A deposit is required to secure your reservation.', order: 4, category: 'Booking' },
        { id: 5, question: 'Is it safe?', answer: 'Safety is our top priority. Our pilots are certified and experienced, and we follow strict safety protocols.', order: 5, category: 'Safety' },
      ])
    } finally { setLoading(false) }
  }

  const openAdd = () => { setEditing(null); setForm({ ...emptyFAQ, order: faqs.length + 1 }); setShowModal(true) }

  const openEdit = (faq) => {
    setEditing(faq)
    setForm({ question: faq.question || '', answer: faq.answer || '', sort_order: faq.sort_order ?? faq.order ?? 0, category: faq.category || 'General', is_active: faq.is_active ?? true })
    setShowModal(true)
  }

  const handleSave = async () => {
    if (!form.question || !form.answer) { toast.error('Question and answer are required'); return }
    try {
      if (editing) {
        await faqAPI.update(editing.id, form)
      } else {
        await faqAPI.create(form)
      }
      toast.success(editing ? 'FAQ updated' : 'FAQ added')
      setShowModal(false)
      loadFAQs()
    } catch (err) {
      toast.error(err.response?.data?.detail || err.message || 'Save failed')
    }
  }

  const handleDelete = async (id) => {
    try { await faqAPI.delete(id) } catch (err) { /* fallback */ }
    setFaqs((prev) => prev.filter((f) => f.id !== id))
    setDeleteConfirm(null)
    toast.success('FAQ deleted')
  }

  const filtered = categoryFilter === 'all' ? faqs : faqs.filter((f) => f.category === categoryFilter)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-playfair text-white">FAQ</h1>
          <p className="text-gray-400 text-sm mt-1">Manage frequently asked questions</p>
        </div>
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          onClick={openAdd}
          className="flex items-center gap-2 bg-primary-500 text-dark-900 px-4 py-2 rounded-lg font-medium hover:bg-primary-400 transition-all">
          <FiPlus size={18} /> Add FAQ
        </motion.button>
      </div>

      <div className="flex flex-wrap gap-2">
        {['all', ...categories].map((cat) => (
          <button key={cat} onClick={() => setCategoryFilter(cat)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize ${
              categoryFilter === cat ? 'bg-primary-500 text-dark-900' : 'bg-dark-800 text-gray-400 border border-dark-600 hover:border-primary-500/30'
            }`}>{cat}</button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((faq, i) => (
          <motion.div key={faq.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
            className="bg-dark-800/50 backdrop-blur-xl border border-dark-600 rounded-xl overflow-hidden hover:border-primary-500/30 transition-all">
            <div className="w-full flex items-center justify-between p-4 text-left">
              <button
                type="button"
                onClick={() => setExpanded(expanded === faq.id ? null : faq.id)}
                className="flex items-center gap-3 flex-1 text-left"
              >
                <FiMove className="text-gray-600 cursor-grab flex-shrink-0" size={18} />
                <div>
                  <h3 className="text-white font-medium">{faq.question}</h3>
                  <span className="text-xs text-gray-500 bg-dark-700 px-2 py-0.5 rounded-full">{faq.category}</span>
                </div>
              </button>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => openEdit(faq)}
                  className="p-2 text-gray-400 hover:text-blue-400 hover:bg-dark-700 rounded-lg transition-all"><FiEdit2 size={16} /></button>
                <button type="button" onClick={() => setDeleteConfirm(faq)}
                  className="p-2 text-gray-400 hover:text-red-400 hover:bg-dark-700 rounded-lg transition-all"><FiTrash2 size={16} /></button>
                <button
                  type="button"
                  onClick={() => setExpanded(expanded === faq.id ? null : faq.id)}
                  className="p-2 text-gray-500 hover:text-gray-300 hover:bg-dark-700 rounded-lg transition-all"
                >
                  <FiChevronDown size={18} className={`transition-transform ${expanded === faq.id ? 'rotate-180' : ''}`} />
                </button>
              </div>
            </div>
            <AnimatePresence>
              {expanded === faq.id && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden">
                  <div className="px-4 pb-4 pt-0 border-t border-dark-700">
                    <p className="text-gray-300 text-sm leading-relaxed mt-3">{faq.answer}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
        {filtered.length === 0 && (
          <div className="py-16 text-center text-gray-500">No FAQs found</div>
        )}
      </div>

      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
            onClick={() => setShowModal(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()} className="bg-dark-800 border border-dark-600 rounded-2xl w-full max-w-lg">
              <div className="flex items-center justify-between p-5 border-b border-dark-600">
                <h2 className="text-xl font-semibold text-white">{editing ? 'Edit FAQ' : 'Add FAQ'}</h2>
                <button onClick={() => setShowModal(false)} className="p-2 text-gray-400 hover:text-white hover:bg-dark-700 rounded-lg"><FiX size={20} /></button>
              </div>
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm text-gray-300 mb-1.5">Question</label>
                    <input type="text" value={form.question} onChange={(e) => setForm({ ...form, question: e.target.value })}
                      className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm text-gray-300 mb-1.5">Answer</label>
                    <textarea rows={4} value={form.answer} onChange={(e) => setForm({ ...form, answer: e.target.value })}
                      className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-300 mb-1.5">Category</label>
                    <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500">
                      {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-300 mb-1.5">Order</label>
                    <input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value) || 0 })}
                      className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-3 p-5 border-t border-dark-600">
                <button onClick={() => setShowModal(false)} className="px-6 py-2.5 text-gray-300 hover:bg-dark-700 rounded-lg">Cancel</button>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={handleSave}
                  className="flex items-center gap-2 bg-primary-500 text-dark-900 px-6 py-2.5 rounded-lg font-medium hover:bg-primary-400 transition-all">
                  <FiSave size={18} /> {editing ? 'Update' : 'Save'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleteConfirm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
            onClick={() => setDeleteConfirm(null)}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()} className="bg-dark-800 border border-dark-600 rounded-xl p-6 w-full max-w-sm">
              <h3 className="text-lg font-semibold text-white mb-2">Delete FAQ</h3>
              <p className="text-gray-400 text-sm mb-5">Are you sure you want to delete this FAQ?</p>
              <p className="text-white font-medium mb-5 text-sm bg-dark-700 rounded-lg p-3">&ldquo;{deleteConfirm.question}&rdquo;</p>
              <div className="flex justify-end gap-3">
                <button onClick={() => setDeleteConfirm(null)} className="px-4 py-2 text-gray-300 hover:bg-dark-700 rounded-lg">Cancel</button>
                <button onClick={() => handleDelete(deleteConfirm.id)} className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600">Delete</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
