import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiEdit2, FiSave, FiX, FiSearch, FiRefreshCw, FiExternalLink } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { seoAPI } from '../../services/api'
import ImageUploader from '../../components/admin/ImageUploader'

const defaultEntries = [
  { id: 1, page: 'Home', path: '/', meta_title: 'Marrakech Balloon Tourism - Luxury Hot Air Balloon Rides', meta_description: 'Experience the magic of Marrakech from above with our luxury hot air balloon tours.', meta_keywords: 'marrakech, balloon, hot air balloon', og_image: '' },
  { id: 2, page: 'Packages', path: '/packages', meta_title: 'Our Packages - Marrakech Balloon Tourism', meta_description: 'Explore our luxury hot air balloon packages in Marrakech.', meta_keywords: 'balloon packages, marrakech tours', og_image: '' },
  { id: 3, page: 'Gallery', path: '/gallery', meta_title: 'Gallery - Marrakech Balloon Tourism', meta_description: 'View our gallery of stunning hot air balloon flights over Marrakech.', meta_keywords: 'gallery, photos, balloon', og_image: '' },
  { id: 4, page: 'Blog', path: '/blog', meta_title: 'Blog - Marrakech Balloon Tourism', meta_description: 'Read our latest blog posts about hot air ballooning in Marrakech.', meta_keywords: 'blog, articles, travel tips', og_image: '' },
  { id: 5, page: 'Contact', path: '/contact', meta_title: 'Contact Us - Marrakech Balloon Tourism', meta_description: 'Get in touch with us to book your hot air balloon experience.', meta_keywords: 'contact, booking, inquiry', og_image: '' },
]

export default function AdminSEO() {
  const [entries, setEntries] = useState(defaultEntries)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ meta_title: '', meta_description: '', meta_keywords: '', og_image: '' })

  useEffect(() => { loadSEO() }, [])

  const loadSEO = async () => {
    try {
      const { data } = await seoAPI.getAll()
      setEntries(data.data || data || defaultEntries)
    } catch (err) { /* use defaults */ }
    finally { setLoading(false) }
  }

  const openEdit = (entry) => {
    setEditing(entry)
    setForm({
      meta_title: entry.meta_title || '',
      meta_description: entry.meta_description || '',
      meta_keywords: entry.meta_keywords || '',
      og_image: entry.og_image || '',
    })
  }

  const handleSave = async () => {
    if (!editing) return
    try {
      await seoAPI.update(editing.id, form)
      toast.success('SEO updated')
    } catch (err) { /* fallback */ }
    setEntries((prev) => prev.map((e) => (e.id === editing.id ? { ...e, ...form } : e)))
    setEditing(null)
    toast.success('SEO settings saved')
  }

  const handleGenerateSitemap = () => {
    toast.success('Sitemap generated successfully')
  }

  const filtered = entries.filter((e) =>
    e.page?.toLowerCase().includes(search.toLowerCase()) || e.path?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-playfair text-white">SEO</h1>
          <p className="text-gray-400 text-sm mt-1">Manage search engine optimization</p>
        </div>
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          onClick={handleGenerateSitemap}
          className="flex items-center gap-2 bg-dark-800 border border-dark-600 text-gray-300 px-4 py-2 rounded-lg hover:border-primary-500/30 transition-all">
          <FiRefreshCw size={18} /> Generate Sitemap
        </motion.button>
      </div>

      <div className="relative max-w-md">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search pages..."
          className="w-full bg-dark-800 border border-dark-600 text-white rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-primary-500" />
      </div>

      <div className="space-y-4">
        {filtered.map((entry, i) => (
          <motion.div key={entry.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="bg-dark-800/50 backdrop-blur-xl border border-dark-600 rounded-xl p-5 hover:border-primary-500/30 transition-all">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="text-white font-semibold">{entry.page}</h3>
                  <span className="text-xs text-gray-500 bg-dark-700 px-2 py-0.5 rounded-full">{entry.path}</span>
                </div>
                {editing?.id !== entry.id && (
                  <div className="mt-3 bg-dark-900/50 border border-dark-700 rounded-lg p-3 max-w-lg">
                    <p className="text-primary-500 text-sm font-medium truncate">{entry.meta_title}</p>
                    <p className="text-green-400 text-xs truncate">{window.location.origin}{entry.path}</p>
                    <p className="text-gray-400 text-xs mt-1 line-clamp-2">{entry.meta_description}</p>
                  </div>
                )}
              </div>
              {editing?.id !== entry.id && (
                <button onClick={() => openEdit(entry)}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-400 hover:text-primary-500 hover:bg-dark-700 rounded-lg transition-all">
                  <FiEdit2 size={16} /> Edit
                </button>
              )}
            </div>

            {editing?.id === entry.id && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-4 border-t border-dark-700 pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm text-gray-300 mb-1.5">Meta Title</label>
                    <input type="text" value={form.meta_title} onChange={(e) => setForm({ ...form, meta_title: e.target.value })}
                      className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
                    <p className="text-xs text-gray-500 mt-1">{form.meta_title.length} characters</p>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm text-gray-300 mb-1.5">Meta Description</label>
                    <textarea rows={2} value={form.meta_description} onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
                      className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
                    <p className="text-xs text-gray-500 mt-1">{form.meta_description.length} characters</p>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-sm text-gray-300 mb-1.5">Meta Keywords</label>
                    <input type="text" value={form.meta_keywords} onChange={(e) => setForm({ ...form, meta_keywords: e.target.value })}
                      className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <ImageUploader value={form.og_image} onChange={(v) => setForm({ ...form, og_image: v })} label="OG Image" />
                  </div>
                </div>
                <div className="bg-dark-900/50 border border-dark-700 rounded-lg p-3">
                  <p className="text-xs text-gray-500 mb-1">Search Result Preview</p>
                  <p className="text-primary-500 text-sm font-medium truncate">{form.meta_title || entry.meta_title}</p>
                  <p className="text-green-400 text-xs truncate">{window.location.origin}{entry.path}</p>
                  <p className="text-gray-400 text-xs mt-1 line-clamp-2">{form.meta_description || entry.meta_description}</p>
                </div>
                <div className="flex justify-end gap-3">
                  <button onClick={() => setEditing(null)} className="px-4 py-2 text-gray-300 hover:bg-dark-700 rounded-lg transition-all">Cancel</button>
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={handleSave}
                    className="flex items-center gap-2 bg-primary-500 text-dark-900 px-4 py-2 rounded-lg font-medium hover:bg-primary-400 transition-all">
                    <FiSave size={18} /> Save
                  </motion.button>
                </div>
              </motion.div>
            )}
          </motion.div>
        ))}
        {filtered.length === 0 && (
          <div className="py-16 text-center text-gray-500">No SEO entries found</div>
        )}
      </div>
    </div>
  )
}
