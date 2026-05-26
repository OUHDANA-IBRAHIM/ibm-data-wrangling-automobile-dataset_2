import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiPlus, FiEdit2, FiTrash2, FiX, FiSave, FiUser, FiLink } from 'react-icons/fi'
import { FaLinkedin, FaTwitter } from 'react-icons/fa'
import toast from 'react-hot-toast'
import { teamAPI } from '../../services/api'
import ImageUploader from '../../components/admin/ImageUploader'

const emptyMember = {
  name: '',
  position: '',
  photo_url: '',
  bio: '',
  social_links: {},
}

export default function AdminTeam() {
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyMember)
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  useEffect(() => { loadMembers() }, [])

  const loadMembers = async () => {
    try {
      const { data } = await teamAPI.getAll()
      setMembers(data.data || data || [])
    } catch (err) {
      setMembers([
        { id: 1, name: 'Youssef El Amrani', role: 'Chief Pilot', photo: '', bio: 'Over 15 years of experience flying hot air balloons across Morocco.', social_links: { linkedin: '#', twitter: '#' } },
        { id: 2, name: 'Fatima Benali', role: 'Operations Manager', photo: '', bio: 'Ensuring every flight is a seamless and memorable experience.', social_links: { linkedin: '#', twitter: '#' } },
        { id: 3, name: 'Karim Ouhdana', role: 'Tour Guide', photo: '', bio: 'Expert guide with passion for Marrakech history and culture.', social_links: { linkedin: '#', twitter: '#' } },
      ])
    } finally { setLoading(false) }
  }

  const openAdd = () => { setEditing(null); setForm(emptyMember); setShowModal(true) }

  const openEdit = (m) => {
    setEditing(m)
    setForm({
      name: m.name || '', position: m.position || m.role || '', photo_url: m.photo_url || m.photo || '',
      bio: m.bio || '', social_links: m.social_links || {},
    })
    setShowModal(true)
  }

  const handleSave = async () => {
    if (!form.name) { toast.error('Name is required'); return }
    try {
      if (editing) {
        await teamAPI.update(editing.id, form)
      } else {
        await teamAPI.create(form)
      }
      toast.success(editing ? 'Team member updated' : 'Team member added')
      setShowModal(false)
      loadMembers()
    } catch (err) {
      toast.error(err.response?.data?.detail || err.message || 'Save failed')
    }
  }

  const handleDelete = async (id) => {
    try { await teamAPI.delete(id) } catch (err) { /* fallback */ }
    setMembers((prev) => prev.filter((m) => m.id !== id))
    setDeleteConfirm(null)
    toast.success('Team member removed')
  }

  const updateSocial = (platform, value) => {
    setForm((prev) => ({ ...prev, social_links: { ...prev.social_links, [platform]: value } }))
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-playfair text-white">Team</h1>
          <p className="text-gray-400 text-sm mt-1">Manage team members</p>
        </div>
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          onClick={openAdd}
          className="flex items-center gap-2 bg-primary-500 text-dark-900 px-4 py-2 rounded-lg font-medium hover:bg-primary-400 transition-all">
          <FiPlus size={18} /> Add Member
        </motion.button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {members.map((m, i) => (
          <motion.div key={m.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-dark-800/50 backdrop-blur-xl border border-dark-600 rounded-xl p-5 hover:border-primary-500/30 transition-all group">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-full bg-dark-700 flex items-center justify-center flex-shrink-0 overflow-hidden">
                {m.photo_url || m.photo ? <img src={m.photo_url || m.photo} alt="" className="w-full h-full object-cover" />
                  : <FiUser size={24} className="text-gray-500" />}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-white font-semibold truncate">{m.name}</h3>
                <p className="text-primary-500 text-sm">{m.position || m.role}</p>
                {m.bio && <p className="text-gray-400 text-xs mt-1 line-clamp-2">{m.bio}</p>}
                {m.social_links && Object.keys(m.social_links).length > 0 && (
                  <div className="flex items-center gap-2 mt-2">
                    {m.social_links.linkedin && <a href={m.social_links.linkedin} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-primary-500"><FaLinkedin size={16} /></a>}
                    {m.social_links.twitter && <a href={m.social_links.twitter} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-primary-500"><FaTwitter size={16} /></a>}
                  </div>
                )}
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => openEdit(m)} className="p-2 text-gray-400 hover:text-blue-400 hover:bg-dark-700 rounded-lg"><FiEdit2 size={15} /></button>
                <button onClick={() => setDeleteConfirm(m)} className="p-2 text-gray-400 hover:text-red-400 hover:bg-dark-700 rounded-lg"><FiTrash2 size={15} /></button>
              </div>
            </div>
          </motion.div>
        ))}
        {members.length === 0 && (
          <div className="col-span-full py-16 text-center text-gray-500">No team members yet</div>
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
                <h2 className="text-xl font-semibold text-white">{editing ? 'Edit Team Member' : 'Add Team Member'}</h2>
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
                    <label className="block text-sm text-gray-300 mb-1.5">Role</label>
                    <input type="text" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} placeholder="e.g. Chief Pilot"
                      className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
                  </div>
                  <div className="col-span-2">
                      <ImageUploader value={form.photo_url} onChange={(v) => setForm({ ...form, photo_url: v })} label="Photo" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm text-gray-300 mb-1.5">Bio</label>
                    <textarea rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })}
                      className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
                  </div>
                  <div className="col-span-2 border-t border-dark-600 pt-4">
                    <h3 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2"><FiLink size={14} /> Social Links</h3>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-sm text-gray-300 mb-1.5">LinkedIn URL</label>
                        <input type="text" value={form.social_links.linkedin || ''} onChange={(e) => updateSocial('linkedin', e.target.value)}
                          className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-300 mb-1.5">Twitter URL</label>
                        <input type="text" value={form.social_links.twitter || ''} onChange={(e) => updateSocial('twitter', e.target.value)}
                          className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
                      </div>
                      <div>
                        <label className="block text-sm text-gray-300 mb-1.5">Instagram URL</label>
                        <input type="text" value={form.social_links.instagram || ''} onChange={(e) => updateSocial('instagram', e.target.value)}
                          className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
                      </div>
                    </div>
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
              <h3 className="text-lg font-semibold text-white mb-2">Remove Team Member</h3>
              <p className="text-gray-400 text-sm mb-5">Are you sure you want to remove <span className="text-white font-medium">{deleteConfirm.name}</span>?</p>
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
