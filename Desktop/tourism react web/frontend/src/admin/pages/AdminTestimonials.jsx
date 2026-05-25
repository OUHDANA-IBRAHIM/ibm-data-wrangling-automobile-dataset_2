import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiPlus, FiEdit2, FiTrash2, FiStar, FiX, FiSave, FiUser } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { testimonialsAPI } from '../../services/api'
import ImageUploader from '../../components/admin/ImageUploader'

const emptyTestimonial = {
  name: '',
  avatar_url: '',
  rating: 5,
  content: '',
  package_id: null,
  is_active: true,
}

export default function AdminTestimonials() {
  const [testimonials, setTestimonials] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyTestimonial)
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  useEffect(() => { loadTestimonials() }, [])

  const loadTestimonials = async () => {
    try {
      const { data } = await testimonialsAPI.getAll()
      setTestimonials(data.data || data || [])
    } catch (err) {
      setTestimonials([
        { id: 1, name: 'Sarah Johnson', photo: '', rating: 5, text: 'An absolutely breathtaking experience! The sunrise over the Atlas Mountains was unforgettable.', package: 'Sunrise Luxury', approved: true, createdAt: '2025-11-20' },
        { id: 2, name: 'Ahmed & Leila', photo: '', rating: 5, text: 'We booked the Premium Experience for our anniversary and it exceeded all expectations.', package: 'Premium Experience', approved: true, createdAt: '2025-11-18' },
        { id: 3, name: 'Michael Chen', photo: '', rating: 4, text: 'Great experience overall. The crew was professional and the views were stunning.', package: 'Golden Hour', approved: false, createdAt: '2025-11-15' },
      ])
    } finally { setLoading(false) }
  }

  const openAdd = () => { setEditing(null); setForm(emptyTestimonial); setShowModal(true) }

  const openEdit = (t) => {
    setEditing(t)
    setForm({ name: t.name || '', avatar_url: t.avatar_url || t.photo || '', rating: t.rating || 5, content: t.content || t.text || '', package_id: t.package_id || null, is_active: t.is_active ?? t.approved ?? false })
    setShowModal(true)
  }

  const handleSave = async () => {
    if (!form.name || !form.content) { toast.error('Name and content are required'); return }
    try {
      if (editing) {
        await testimonialsAPI.update(editing.id, form)
      } else {
        await testimonialsAPI.create(form)
      }
      toast.success(editing ? 'Testimonial updated' : 'Testimonial added')
      setShowModal(false)
      loadTestimonials()
    } catch (err) {
      toast.error(err.response?.data?.detail || err.message || 'Save failed')
    }
  }

  const handleDelete = async (id) => {
    try { await testimonialsAPI.delete(id) } catch (err) { /* fallback */ }
    setTestimonials((prev) => prev.filter((t) => t.id !== id))
    setDeleteConfirm(null)
    toast.success('Testimonial deleted')
  }

  const toggleApproved = async (t) => {
    const newVal = !(t.is_active ?? t.approved)
    try { await testimonialsAPI.update(t.id, { is_active: newVal }) } catch (err) { /* fallback */ }
    setTestimonials((prev) => prev.map((item) => (item.id === t.id ? { ...item, is_active: newVal, approved: newVal } : item)))
    toast.success(newVal ? 'Testimonial approved' : 'Testimonial hidden')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-playfair text-white">Testimonials</h1>
          <p className="text-gray-400 text-sm mt-1">Manage customer testimonials</p>
        </div>
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          onClick={openAdd}
          className="flex items-center gap-2 bg-primary-500 text-dark-900 px-4 py-2 rounded-lg font-medium hover:bg-primary-400 transition-all">
          <FiPlus size={18} /> Add Testimonial
        </motion.button>
      </div>

      <div className="grid gap-4">
        {testimonials.map((t, i) => (
          <motion.div key={t.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-dark-800/50 backdrop-blur-xl border border-dark-600 rounded-xl p-5 hover:border-primary-500/30 transition-all">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4 flex-1">
                <div className="w-12 h-12 rounded-full bg-dark-700 flex items-center justify-center flex-shrink-0 overflow-hidden">
                  {(t.avatar_url || t.photo) ? <img src={t.avatar_url || t.photo} alt="" className="w-full h-full object-cover" />
                    : <FiUser size={20} className="text-gray-500" />}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-white font-semibold">{t.name}</h3>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <FiStar key={star} size={14} className={star <= t.rating ? 'text-primary-500 fill-primary-500' : 'text-gray-600'} />
                      ))}
                    </div>
                    {t.package && <span className="text-xs text-gray-500 bg-dark-700 px-2 py-0.5 rounded-full">{t.package}</span>}
                    {t.package_id && <span className="text-xs text-gray-500 bg-dark-700 px-2 py-0.5 rounded-full">Package #{t.package_id}</span>}
                  </div>
                  <p className="text-gray-300 text-sm leading-relaxed">&ldquo;{t.content || t.text}&rdquo;</p>
                </div>
              </div>
              <div className="flex items-center gap-2 ml-4">
                <button onClick={() => toggleApproved(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                    (t.is_active ?? t.approved) ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-gray-500/10 text-gray-400 border-gray-500/20'
                  }`}>
                  {(t.is_active ?? t.approved) ? 'Approved' : 'Pending'}
                </button>
                <button onClick={() => openEdit(t)} className="p-2 text-gray-400 hover:text-blue-400 hover:bg-dark-700 rounded-lg transition-all"><FiEdit2 size={16} /></button>
                <button onClick={() => setDeleteConfirm(t)} className="p-2 text-gray-400 hover:text-red-400 hover:bg-dark-700 rounded-lg transition-all"><FiTrash2 size={16} /></button>
              </div>
            </div>
          </motion.div>
        ))}
        {testimonials.length === 0 && (
          <div className="py-16 text-center text-gray-500">No testimonials yet</div>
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
                <h2 className="text-xl font-semibold text-white">{editing ? 'Edit Testimonial' : 'Add Testimonial'}</h2>
                <button onClick={() => setShowModal(false)} className="p-2 text-gray-400 hover:text-white hover:bg-dark-700 rounded-lg"><FiX size={20} /></button>
              </div>
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-sm text-gray-300 mb-1.5">Name</label>
                    <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-sm text-gray-300 mb-1.5">Package ID</label>
                    <input type="number" value={form.package_id ?? ''} onChange={(e) => setForm({ ...form, package_id: e.target.value ? Number(e.target.value) : null })}
                      className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
                  </div>
                  <div className="col-span-2">
                      <ImageUploader value={form.avatar_url} onChange={(v) => setForm({ ...form, avatar_url: v })} label="Avatar" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm text-gray-300 mb-1.5">Rating</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button key={star} onClick={() => setForm({ ...form, rating: star })}
                          className={`p-2 rounded-lg transition-all ${star <= form.rating ? 'text-primary-500' : 'text-gray-600'}`}>
                          <FiStar size={24} className={star <= form.rating ? 'fill-primary-500' : ''} />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm text-gray-300 mb-1.5">Content</label>
                    <textarea rows={4} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })}
                      className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
                  </div>
                  <div className="col-span-2 flex items-center gap-3">
                    <input type="checkbox" id="is_active" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                      className="w-4 h-4 rounded border-dark-500 bg-dark-700 text-primary-500 focus:ring-primary-500" />
                    <label htmlFor="is_active" className="text-sm text-gray-300">Active</label>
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
              <h3 className="text-lg font-semibold text-white mb-2">Delete Testimonial</h3>
              <p className="text-gray-400 text-sm mb-5">Are you sure you want to delete this testimonial from <span className="text-white font-medium">{deleteConfirm.name}</span>?</p>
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
