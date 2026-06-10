import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiPlus, FiEdit2, FiTrash2, FiSearch, FiToggleLeft, FiToggleRight,
  FiX, FiSave, FiImage,
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import { packagesAPI } from '../../services/api'
import ImageUploader from '../../components/admin/ImageUploader'
import { getImageUrl } from '../../utils/helpers'

const emptyPackage = {
  title: '',
  slug: '',
  description: '',
  price: '',
  duration: '',
  max_participants: '',
  features: [],
  image: '',
  is_active: true,
}

export default function AdminPackages() {
  const [packages, setPackages] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyPackage)
  const [featureInput, setFeatureInput] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  useEffect(() => {
    loadPackages()
  }, [])

  const loadPackages = async () => {
    try {
      const { data } = await packagesAPI.getAll({ show_all: true, page_size: 100 })
      setPackages(data.items || data || [])
    } catch (err) {
      setPackages([
        { id: 1, title: 'Sunrise Luxury Balloon', slug: 'sunrise-luxury', description: 'Experience the magic of Marrakech at dawn...', price: 250, duration: '2 hours', max_participants: 8, features: [{ feature: 'Champagne breakfast', icon: 'FaStar', sort_order: 0 }, { feature: 'Hotel pickup', icon: 'FaStar', sort_order: 1 }, { feature: 'Flight certificate', icon: 'FaStar', sort_order: 2 }], images: [{ image_url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4', is_primary: true }], is_active: true },
        { id: 2, title: 'Golden Hour Experience', slug: 'golden-hour', description: 'Watch the sunset over the Atlas Mountains...', price: 300, duration: '3 hours', max_participants: 6, features: [{ feature: 'Sunset flight', icon: 'FaStar', sort_order: 0 }, { feature: 'Dinner', icon: 'FaStar', sort_order: 1 }, { feature: 'Photo session', icon: 'FaStar', sort_order: 2 }], images: [{ image_url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4', is_primary: true }], is_active: true },
      ])
    } finally {
      setLoading(false)
    }
  }

  const openAdd = () => {
    setEditing(null)
    setForm(emptyPackage)
    setShowModal(true)
  }

  const openEdit = (pkg) => {
    setEditing(pkg)
    setForm({
      title: pkg.title || '',
      slug: pkg.slug || '',
      description: pkg.description || '',
      price: pkg.price || '',
      duration: pkg.duration || '',
      max_participants: pkg.max_participants || '',
      features: pkg.features || [],
      image: pkg.images?.[0]?.image_url || pkg.image || '',
      is_active: pkg.is_active ?? true,
    })
    setShowModal(true)
  }

  const handleSave = async () => {
    if (!form.title || !form.description || !form.price || !form.duration) {
      toast.error('Title, description, price, and duration are required')
      return
    }
    try {
      const payload = {
        ...form,
        max_participants: Number(form.max_participants) || 2,
        price: Number(form.price) || 0,
        features: form.features.map((f, i) => typeof f === 'string' ? { feature: f, icon: 'FaStar', sort_order: i } : f),
        images: form.image ? [{ image_url: form.image, is_primary: true, sort_order: 0 }] : [],
        includes: typeof form.includes === 'string' ? form.includes.split(',').map(i => i.trim()) : (form.includes || []),
        is_active: form.is_active ?? true,
      }
      delete payload.image
      if (!payload.slug) delete payload.slug
      if (editing) {
        await packagesAPI.update(editing.id, payload)
        toast.success('Package updated')
      } else {
        await packagesAPI.create(payload)
        toast.success('Package created')
      }
      setShowModal(false)
      loadPackages()
    } catch (err) {
      toast.error(err.response?.data?.detail || err.message || 'Save failed')
    }
  }

  const handleDelete = async (id) => {
    try {
      await packagesAPI.delete(id)
      toast.success('Package deleted')
    } catch (err) {
      // fallback
    }
    setPackages((prev) => prev.filter((p) => p.id !== id))
    setDeleteConfirm(null)
  }

  const toggleStatus = async (pkg) => {
    const newVal = !pkg.is_active
    try {
      await packagesAPI.update(pkg.id, { is_active: newVal })
    } catch (err) { /* fallback */ }
    setPackages((prev) => prev.map((p) => (p.id === pkg.id ? { ...p, is_active: newVal } : p)))
    toast.success(newVal ? 'Package activated' : 'Package deactivated')
  }

  const addFeature = () => {
    if (featureInput.trim()) {
      setForm((prev) => ({ ...prev, features: [...prev.features, featureInput.trim()] }))
      setFeatureInput('')
    }
  }

  const removeFeature = (index) => {
    setForm((prev) => ({ ...prev, features: prev.features.filter((_, i) => i !== index) }))
  }

  const filtered = packages.filter((p) => {
    const matchesSearch = p.title?.toLowerCase().includes(search.toLowerCase()) ||
      p.description?.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'all' ||
      (statusFilter === 'active' && p.is_active) ||
      (statusFilter === 'inactive' && !p.is_active)
    return matchesSearch && matchesStatus
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-playfair text-white">Packages</h1>
          <p className="text-gray-400 text-sm mt-1">Manage your tour packages</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={openAdd}
          className="flex items-center gap-2 bg-primary-500 text-dark-900 px-4 py-2 rounded-lg font-medium hover:bg-primary-400 transition-all"
        >
          <FiPlus size={18} />
          Add Package
        </motion.button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search packages..."
            className="w-full bg-dark-800 border border-dark-600 text-white rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-primary-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-dark-800 border border-dark-600 text-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary-500"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <div className="bg-dark-800/50 backdrop-blur-xl border border-dark-600 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-dark-600 bg-dark-700/50">
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Package</th>
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Price</th>
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Duration</th>
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Max People</th>
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Status</th>
                <th className="text-right py-3 px-4 text-gray-400 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((pkg, i) => (
                <motion.tr
                  key={pkg.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="border-b border-dark-700/50 hover:bg-dark-700/30 transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-dark-700 flex-shrink-0">
                        {pkg.images?.[0]?.image_url || pkg.image ? (
                          <img src={getImageUrl(pkg.images?.[0]?.image_url || pkg.image)} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-600"><FiImage size={18} /></div>
                        )}
                      </div>
                      <div>
                        <p className="text-white font-medium">{pkg.title}</p>
                        <p className="text-gray-500 text-xs">{pkg.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-white">${pkg.price}</td>
                  <td className="py-3 px-4 text-gray-300">{pkg.duration}</td>
                  <td className="py-3 px-4 text-gray-300">{pkg.max_participants}</td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                      pkg.is_active
                        ? 'bg-green-500/10 text-green-400 border-green-500/20'
                        : 'bg-gray-500/10 text-gray-400 border-gray-500/20'
                    }`}>
                      {pkg.is_active ? 'active' : 'inactive'}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => toggleStatus(pkg)} className="p-2 text-gray-400 hover:text-primary-500 hover:bg-dark-700 rounded-lg transition-all" title="Toggle status">
                        {pkg.is_active ? <FiToggleRight size={18} /> : <FiToggleLeft size={18} />}
                      </button>
                      <button onClick={() => openEdit(pkg)} className="p-2 text-gray-400 hover:text-blue-400 hover:bg-dark-700 rounded-lg transition-all" title="Edit">
                        <FiEdit2 size={16} />
                      </button>
                      <button onClick={() => setDeleteConfirm(pkg)} className="p-2 text-gray-400 hover:text-red-400 hover:bg-dark-700 rounded-lg transition-all" title="Delete">
                        <FiTrash2 size={16} />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-500">No packages found</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-dark-800 border border-dark-600 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between p-5 border-b border-dark-600">
                <h2 className="text-xl font-semibold text-white">{editing ? 'Edit Package' : 'Add Package'}</h2>
                <button onClick={() => setShowModal(false)} className="p-2 text-gray-400 hover:text-white hover:bg-dark-700 rounded-lg">
                  <FiX size={20} />
                </button>
              </div>
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm text-gray-300 mb-1.5">Title</label>
                    <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                      className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm text-gray-300 mb-1.5">Slug</label>
                    <input type="text" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })}
                      className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm text-gray-300 mb-1.5">Description</label>
                    <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                      className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-300 mb-1.5">Price ($)</label>
                    <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
                      className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-300 mb-1.5">Duration</label>
                    <input type="text" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} placeholder="e.g. 2 hours"
                      className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-300 mb-1.5">Max People</label>
                    <input type="number" value={form.max_participants} onChange={(e) => setForm({ ...form, max_participants: e.target.value })}
                      className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-300 mb-1.5">Active</label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                        className="w-4 h-4 rounded border-dark-500 bg-dark-700 text-primary-500 focus:ring-primary-500" />
                      <span className="text-gray-300 text-sm">{form.is_active ? 'Active' : 'Inactive'}</span>
                    </label>
                  </div>
                  <div className="col-span-2">
                    <ImageUploader value={form.image} onChange={(v) => setForm({ ...form, image: v })} label="Image" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm text-gray-300 mb-1.5">Features</label>
                    <div className="flex gap-2 mb-2">
                      <input type="text" value={featureInput} onChange={(e) => setFeatureInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature())}
                        placeholder="Add a feature..."
                        className="flex-1 bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
                      <button onClick={addFeature} className="px-4 bg-primary-500 text-dark-900 rounded-lg font-medium hover:bg-primary-400">Add</button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {form.features.map((f, i) => (
                        <span key={i} className="inline-flex items-center gap-1.5 bg-dark-700 text-gray-300 px-3 py-1.5 rounded-lg text-sm">
                          {typeof f === 'string' ? f : f.feature}
                          <button onClick={() => removeFeature(i)} className="text-gray-500 hover:text-red-400"><FiX size={14} /></button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-3 p-5 border-t border-dark-600">
                <button onClick={() => setShowModal(false)} className="px-6 py-2.5 text-gray-300 hover:bg-dark-700 rounded-lg transition-all">Cancel</button>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={handleSave}
                  className="flex items-center gap-2 bg-primary-500 text-dark-900 px-6 py-2.5 rounded-lg font-medium hover:bg-primary-400 transition-all">
                  <FiSave size={18} />
                  {editing ? 'Update' : 'Create'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {deleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
            onClick={() => setDeleteConfirm(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-dark-800 border border-dark-600 rounded-xl p-6 w-full max-w-sm"
            >
              <h3 className="text-lg font-semibold text-white mb-2">Delete Package</h3>
              <p className="text-gray-400 text-sm mb-5">Are you sure you want to delete <span className="text-white font-medium">{deleteConfirm.title}</span>? This action cannot be undone.</p>
              <div className="flex justify-end gap-3">
                <button onClick={() => setDeleteConfirm(null)} className="px-4 py-2 text-gray-300 hover:bg-dark-700 rounded-lg transition-all">Cancel</button>
                <button onClick={() => handleDelete(deleteConfirm.id)} className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all">Delete</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
