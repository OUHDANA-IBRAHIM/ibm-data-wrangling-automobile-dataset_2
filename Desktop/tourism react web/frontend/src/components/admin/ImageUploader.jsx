import { useState, useRef } from 'react'
import { FiUpload, FiX, FiImage } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { mediaAPI } from '../../services/api'
import { getImageUrl } from '../../utils/helpers'

export default function ImageUploader({ value, onChange, label = 'Image' }) {
  const [uploading, setUploading] = useState(false)
  const inputRef = useRef(null)

  const handleFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const { data } = await mediaAPI.upload(formData)
      onChange(data.file_path)
      toast.success('Image uploaded')
    } catch (err) {
      toast.error('Upload failed')
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div>
      <label className="block text-sm text-gray-300 mb-1.5">{label}</label>
      <div className="flex gap-2">
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste image URL or upload"
          className="flex-1 bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary-500"
        />
        <label className="flex items-center gap-2 px-4 bg-primary-500/20 border border-primary-500/30 text-primary-400 rounded-lg cursor-pointer hover:bg-primary-500/30 transition-all whitespace-nowrap text-sm">
          {uploading ? (
            <div className="w-4 h-4 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
          ) : (
            <FiUpload size={16} />
          )}
          <span>Upload</span>
          <input ref={inputRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
        </label>
      </div>
      {value && (
        <div className="relative mt-2 inline-block group">
          <img src={getImageUrl(value)} alt="preview" className="h-20 w-32 object-cover rounded-lg border border-dark-500" />
          <button onClick={() => onChange('')} className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all">
            <FiX size={12} />
          </button>
        </div>
      )}
    </div>
  )
}
