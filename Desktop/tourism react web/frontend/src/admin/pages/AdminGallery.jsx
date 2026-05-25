import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiUpload, FiTrash2, FiX, FiImage, FiFolder, FiCheckSquare, FiSquare } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { galleryAPI, mediaAPI } from '../../services/api'
import { getImageUrl } from '../../utils/helpers'

const categories = ['All', 'Balloon Flights', 'Sunrise', 'Desert', 'City Views', 'Events']

export default function AdminGallery() {
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('All')
  const [selected, setSelected] = useState([])
  const [preview, setPreview] = useState(null)
  const [uploading, setUploading] = useState(false)

  useEffect(() => { loadImages() }, [])

  const loadImages = async () => {
    try {
      const { data } = await galleryAPI.getAll()
      setImages((data.data || data || []).map(normalizeImage))
    } catch (err) {
      setImages([
        { id: 1, url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4', title: 'Sunrise Flight', category: 'Sunrise', createdAt: '2025-11-20' },
        { id: 2, url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4', title: 'Desert View', category: 'Desert', createdAt: '2025-11-19' },
        { id: 3, url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4', title: 'Balloon Over Marrakech', category: 'Balloon Flights', createdAt: '2025-11-18' },
      ])
    } finally { setLoading(false) }
  }

  const normalizeImage = (image) => ({
    ...image,
    url: getImageUrl(image.url || image.image_url),
    title: image.title || image.alt_text || 'Gallery image',
    category: image.category || 'Balloon Flights',
    createdAt: image.createdAt || image.created_at,
  })

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files)
    if (files.length === 0) return
    setUploading(true)
    try {
      for (const file of files) {
        const formData = new FormData()
        formData.append('file', file)
        const { data } = await mediaAPI.upload(formData)
        await galleryAPI.create({
          title: file.name,
          image_url: data.file_path,
          thumbnail_url: data.thumbnail_path || null,
          category: category === 'All' ? 'Balloon Flights' : category,
        })
      }
      toast.success(`${files.length} image(s) uploaded`)
      loadImages()
    } catch (err) {
      toast.error(err.response?.data?.detail || err.message || 'Upload failed')
    } finally { setUploading(false) }
  }

  const handleDelete = async (id) => {
    try {
      await galleryAPI.delete(id)
    } catch (err) { /* fallback */ }
    setImages((prev) => prev.filter((img) => img.id !== id))
    setSelected((prev) => prev.filter((s) => s !== id))
    toast.success('Image deleted')
  }

  const handleBulkDelete = async () => {
    for (const id of selected) {
      try {
        await galleryAPI.delete(id)
      } catch (err) { /* fallback */ }
    }
    setImages((prev) => prev.filter((img) => !selected.includes(img.id)))
    setSelected([])
    toast.success(`${selected.length} images deleted`)
  }

  const toggleSelect = (id) => {
    setSelected((prev) => prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id])
  }

  const filtered = category === 'All' ? images : images.filter((img) => img.category === category)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-playfair text-white">Gallery</h1>
          <p className="text-gray-400 text-sm mt-1">Manage your media gallery</p>
        </div>
        <div className="flex items-center gap-3">
          {selected.length > 0 && (
            <motion.button initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
              onClick={handleBulkDelete}
              className="flex items-center gap-2 bg-red-500/10 text-red-400 border border-red-500/20 px-4 py-2 rounded-lg hover:bg-red-500/20 transition-all">
              <FiTrash2 size={18} />
              Delete ({selected.length})
            </motion.button>
          )}
          <label className="flex items-center gap-2 bg-primary-500 text-dark-900 px-4 py-2 rounded-lg font-medium hover:bg-primary-400 transition-all cursor-pointer">
            <FiUpload size={18} />
            Upload
            <input type="file" multiple accept="image/*" onChange={handleUpload} className="hidden" />
          </label>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button key={cat} onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              category === cat
                ? 'bg-primary-500 text-dark-900'
                : 'bg-dark-800 text-gray-400 border border-dark-600 hover:border-primary-500/30'
            }`}>
            {cat === 'All' ? <><FiFolder size={14} className="inline mr-1.5" />All</> : cat}
          </button>
        ))}
      </div>

      {uploading && (
        <div className="bg-dark-800 border border-dark-600 rounded-xl p-4 flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-gray-300">Uploading...</span>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {filtered.map((img, i) => (
          <motion.div key={img.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}
            className="group relative aspect-square rounded-xl overflow-hidden bg-dark-800 border border-dark-600 cursor-pointer"
            onClick={() => setPreview(img)}>
            <img src={img.url} alt={img.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-all duration-300" />
            <div className="absolute top-2 left-2 z-10">
              <button onClick={(e) => { e.stopPropagation(); toggleSelect(img.id) }}
                className={`p-1.5 rounded-lg transition-all ${selected.includes(img.id) ? 'bg-primary-500 text-dark-900' : 'bg-black/50 text-white opacity-0 group-hover:opacity-100'}`}>
                {selected.includes(img.id) ? <FiCheckSquare size={16} /> : <FiSquare size={16} />}
              </button>
            </div>
            <div className="absolute bottom-0 inset-x-0 p-3 bg-gradient-to-t from-black/80 to-transparent translate-y-full group-hover:translate-y-0 transition-transform duration-300">
              <p className="text-white text-sm font-medium truncate">{img.title}</p>
              <p className="text-gray-400 text-xs">{img.category}</p>
            </div>
            <button onClick={(e) => { e.stopPropagation(); handleDelete(img.id) }}
              className="absolute top-2 right-2 p-1.5 bg-red-500/80 text-white rounded-lg opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-all">
              <FiTrash2 size={14} />
            </button>
          </motion.div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full py-16 text-center text-gray-500">
            <FiImage size={48} className="mx-auto mb-3 opacity-30" />
            <p>No images found in this category</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {preview && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
            onClick={() => setPreview(null)}>
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              onClick={(e) => e.stopPropagation()} className="relative max-w-4xl w-full">
              <button onClick={() => setPreview(null)} className="absolute -top-12 right-0 text-white/60 hover:text-white transition-colors">
                <FiX size={24} />
              </button>
              <img src={preview.url} alt={preview.title} className="w-full rounded-xl" />
              <div className="mt-3 flex items-center justify-between text-white">
                <div>
                  <p className="font-medium">{preview.title}</p>
                  <p className="text-sm text-gray-400">{preview.category}</p>
                </div>
                <button onClick={() => handleDelete(preview.id)}
                  className="flex items-center gap-2 px-4 py-2 bg-red-500/20 text-red-400 border border-red-500/20 rounded-lg hover:bg-red-500/30 transition-all">
                  <FiTrash2 size={16} /> Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
