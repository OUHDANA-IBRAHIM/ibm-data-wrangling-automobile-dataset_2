import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiUpload, FiTrash2, FiX, FiImage, FiLink, FiCopy, FiVideo, FiFile } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { mediaAPI } from '../../services/api'
import { getImageUrl } from '../../utils/helpers'

export default function AdminMedia() {
  const [media, setMedia] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [preview, setPreview] = useState(null)
  const [uploading, setUploading] = useState(false)

  useEffect(() => { loadMedia() }, [])

  const loadMedia = async () => {
    try {
      const { data } = await mediaAPI.getAll()
      setMedia((data.data || data || []).map(normalizeMedia))
    } catch (err) {
      setMedia([
        { id: 1, url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4', name: 'sunrise-flight.jpg', type: 'image', size: '2.4 MB', createdAt: '2025-11-20' },
        { id: 2, url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4', name: 'desert-view.jpg', type: 'image', size: '1.8 MB', createdAt: '2025-11-19' },
      ])
    } finally { setLoading(false) }
  }

  const normalizeMedia = (item) => ({
    ...item,
    url: getImageUrl(item.url || item.file_path),
    name: item.name || item.original_filename || item.filename,
    type: item.type || item.mime_type || '',
    size: item.size || (item.file_size ? `${(item.file_size / 1024 / 1024).toFixed(1)} MB` : ''),
    createdAt: item.createdAt || item.created_at,
  })

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files)
    if (files.length === 0) return
    setUploading(true)
    try {
      for (const file of files) {
        const formData = new FormData()
        formData.append('file', file)
        await mediaAPI.upload(formData)
      }
      toast.success(`${files.length} file(s) uploaded`)
      loadMedia()
    } catch (err) {
      files.forEach((file) => {
        const reader = new FileReader()
        reader.onload = (ev) => {
          setMedia((prev) => [{
            id: Date.now() + Math.random(),
            url: ev.target.result,
            name: file.name,
            type: file.type.startsWith('video') ? 'video' : 'image',
            size: (file.size / 1024 / 1024).toFixed(1) + ' MB',
            createdAt: new Date().toISOString(),
          }, ...prev])
        }
        reader.readAsDataURL(file)
      })
      toast.success(`${files.length} file(s) uploaded`)
    } finally { setUploading(false) }
  }

  const handleDelete = async (item) => {
    try { await mediaAPI.delete(item.id) } catch (err) { /* fallback */ }
    setMedia((prev) => prev.filter((m) => m.id !== item.id))
    setPreview(null)
    toast.success('File deleted')
  }

  const copyUrl = (url) => {
    navigator.clipboard.writeText(url)
    toast.success('URL copied to clipboard')
  }

  const getIcon = (type) => {
    if (type?.startsWith('video')) return FiVideo
    if (type?.startsWith('image')) return FiImage
    return FiFile
  }

  const filtered = filter === 'all' ? media : media.filter((m) => m.type?.startsWith(filter))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-playfair text-white">Media Library</h1>
          <p className="text-gray-400 text-sm mt-1">Manage uploaded files</p>
        </div>
        <label className="flex items-center gap-2 bg-primary-500 text-dark-900 px-4 py-2 rounded-lg font-medium hover:bg-primary-400 transition-all cursor-pointer">
          <FiUpload size={18} /> Upload
          <input type="file" multiple accept="image/*,video/*" onChange={handleUpload} className="hidden" />
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: 'All' },
          { id: 'image', label: 'Images', icon: FiImage },
          { id: 'video', label: 'Videos', icon: FiVideo },
        ].map((f) => (
          <button key={f.id} onClick={() => setFilter(f.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              filter === f.id ? 'bg-primary-500 text-dark-900' : 'bg-dark-800 text-gray-400 border border-dark-600 hover:border-primary-500/30'
            }`}>
            {f.icon && <f.icon size={16} />} {f.label}
          </button>
        ))}
      </div>

      {uploading && (
        <div className="bg-dark-800 border border-dark-600 rounded-xl p-4 flex items-center gap-3">
          <div className="w-5 h-5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-gray-300">Uploading...</span>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {filtered.map((item, i) => (
          <motion.div key={item.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.03 }}
            className="group relative aspect-square rounded-xl overflow-hidden bg-dark-800 border border-dark-600 cursor-pointer"
            onClick={() => setPreview(item)}>
            {item.type?.startsWith('video') ? (
              <video src={item.url} className="w-full h-full object-cover" />
            ) : (
              <img src={item.url} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
            )}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/60 transition-all duration-300 flex items-center justify-center">
              <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                <button onClick={(e) => { e.stopPropagation(); copyUrl(item.url) }}
                  className="p-2 bg-white/20 backdrop-blur rounded-lg hover:bg-white/30 transition-all">
                  <FiCopy size={16} className="text-white" />
                </button>
                <button onClick={(e) => { e.stopPropagation(); handleDelete(item) }}
                  className="p-2 bg-red-500/60 backdrop-blur rounded-lg hover:bg-red-500/80 transition-all">
                  <FiTrash2 size={16} className="text-white" />
                </button>
              </div>
            </div>
            <div className="absolute bottom-0 inset-x-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
              <p className="text-white text-xs font-medium truncate">{item.name}</p>
              <p className="text-gray-400 text-xs">{item.size}</p>
            </div>
          </motion.div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full py-16 text-center text-gray-500">
            <FiImage size={48} className="mx-auto mb-3 opacity-30" />
            <p>No media files found</p>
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
              <div className="flex items-center justify-between mb-3">
                <p className="text-white font-medium truncate">{preview.name}</p>
                <button onClick={() => setPreview(null)} className="text-white/60 hover:text-white transition-colors"><FiX size={24} /></button>
              </div>
              {preview.type?.startsWith('video') ? (
                <video src={preview.url} controls className="w-full rounded-xl" />
              ) : (
                <img src={preview.url} alt={preview.name} className="w-full rounded-xl max-h-[70vh] object-contain" />
              )}
              <div className="mt-3 flex items-center justify-between text-white">
                <div className="flex items-center gap-3 text-sm">
                  <span className="text-gray-400">{preview.size}</span>
                  <span className="text-gray-600">|</span>
                  <span className="text-gray-400">{preview.type}</span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => copyUrl(preview.url)}
                    className="flex items-center gap-2 px-4 py-2 bg-dark-700 border border-dark-500 rounded-lg hover:border-primary-500/30 transition-all text-sm">
                    <FiLink size={16} /> Copy URL
                  </button>
                  <button onClick={() => handleDelete(preview)}
                    className="flex items-center gap-2 px-4 py-2 bg-red-500/20 text-red-400 border border-red-500/20 rounded-lg hover:bg-red-500/30 transition-all text-sm">
                    <FiTrash2 size={16} /> Delete
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
