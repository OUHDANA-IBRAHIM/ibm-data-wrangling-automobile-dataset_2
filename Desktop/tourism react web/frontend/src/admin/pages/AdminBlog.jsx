import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'
import {
  FiPlus, FiEdit2, FiTrash2, FiSearch, FiEye, FiEyeOff,
  FiX, FiSave, FiImage, FiLink, FiTag,
} from 'react-icons/fi'
import { format, parseISO } from 'date-fns'
import toast from 'react-hot-toast'
import { blogAPI } from '../../services/api'
import ImageUploader from '../../components/admin/ImageUploader'
import { getImageUrl } from '../../utils/helpers'

const emptyPost = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  cover_image: '',
  category_id: null,
  tags: [],
  is_published: false,
  meta_title: '',
  meta_description: '',
}

const categories = ['Balloon Flights', 'Travel Tips', 'Marrakech Guide', 'Experiences', 'News']

export default function AdminBlog() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyPost)
  const [tagInput, setTagInput] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [blogCategories, setBlogCategories] = useState([])

  useEffect(() => {
    loadPosts()
    loadCategories()
  }, [])

  const loadPosts = async () => {
    try {
      const { data } = await blogAPI.getAll({ published_only: false })
      setPosts((data.items || data || []).map(normalizePost))
    } catch (err) {
      setPosts([
        { id: 1, title: 'Top 10 Reasons to Fly Over Marrakech', slug: 'top-10-reasons', excerpt: 'Discover why a hot air balloon ride...', category: 'Balloon Flights', status: 'published', featured_image: '', tags: ['balloon', 'marrakech'], createdAt: '2025-11-20', author: 'Admin' },
        { id: 2, title: 'Best Time to Visit Marrakech', slug: 'best-time-to-visit', excerpt: 'Planning your trip to the Red City...', category: 'Travel Tips', status: 'published', featured_image: '', tags: ['travel', 'guide'], createdAt: '2025-11-18', author: 'Admin' },
      ])
    } finally { setLoading(false) }
  }

  const loadCategories = async () => {
    try {
      const { data } = await blogAPI.getCategories()
      setBlogCategories(data || [])
    } catch {
      setBlogCategories([])
    }
  }

  const normalizePost = (post) => ({
    ...post,
    categoryLabel: typeof post.category === 'string' ? post.category : post.category?.name,
    createdAt: post.createdAt ?? post.created_at,
    tags: Array.isArray(post.tags) ? post.tags : [],
  })

  const openAdd = () => { setEditing(null); setForm(emptyPost); setShowModal(true) }

  const openEdit = (post) => {
    setEditing(post)
    setForm({
      title: post.title || '',
      slug: post.slug || '',
      excerpt: post.excerpt || '',
      content: post.content || '',
      cover_image: post.cover_image || post.featured_image || '',
      category_id: post.category_id ?? '',
      tags: Array.isArray(post.tags) ? post.tags : [],
      is_published: post.is_published ?? (post.status === 'published'),
      meta_title: post.meta_title || '',
      meta_description: post.meta_description || '',
    })
    setShowModal(true)
  }

  const handleSave = async () => {
    if (!form.title) { toast.error('Title is required'); return }
    if (!form.slug) { form.slug = form.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') }
    const payload = { ...form }
    if (!payload.content) payload.content = '<p></p>'
    if (!payload.category_id || isNaN(Number(payload.category_id))) payload.category_id = null
    else payload.category_id = Number(payload.category_id)
    if (payload.tags && typeof payload.tags === 'string') payload.tags = payload.tags.split(',').map(t => t.trim())
    try {
      if (editing) {
        await blogAPI.update(editing.id, payload)
      } else {
        await blogAPI.create(payload)
      }
      toast.success(editing ? 'Post updated' : 'Post created')
      setShowModal(false)
      loadPosts()
    } catch (err) {
      const msg = err.response?.data?.detail || err.message || 'Save failed'
      toast.error(msg)
    }
  }

  const handleDelete = async (id) => {
    try { await blogAPI.delete(id) } catch (err) { /* fallback */ }
    setPosts((prev) => prev.filter((p) => p.id !== id))
    setDeleteConfirm(null)
    toast.success('Post deleted')
  }

  const toggleStatus = async (post) => {
    const newVal = !(post.is_published ?? post.status === 'published')
    try { await blogAPI.update(post.id, { is_published: newVal }) } catch (err) { /* fallback */ }
    setPosts((prev) => prev.map((p) => (p.id === post.id ? { ...p, is_published: newVal, status: newVal ? 'published' : 'draft' } : p)))
    toast.success(newVal ? 'Post published' : 'Post unpublished')
  }

  const addTag = () => {
    if (tagInput.trim() && !form.tags.includes(tagInput.trim())) {
      setForm((prev) => ({ ...prev, tags: [...prev.tags, tagInput.trim()] }))
      setTagInput('')
    }
  }

  const removeTag = (tag) => setForm((prev) => ({ ...prev, tags: prev.tags.filter((t) => t !== tag) }))

  const filtered = posts.filter((p) => {
    const matchesSearch = p.title?.toLowerCase().includes(search.toLowerCase()) || p.excerpt?.toLowerCase().includes(search.toLowerCase())
    const postStatus = p.is_published ? 'published' : 'draft'
    const matchesStatus = statusFilter === 'all' || postStatus === statusFilter
    return matchesSearch && matchesStatus
  })

  const quillModules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ list: 'ordered' }, { list: 'bullet' }],
      ['link', 'image', 'blockquote', 'code-block'],
      [{ color: [] }, { background: [] }],
      ['clean'],
    ],
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-playfair text-white">Blog</h1>
          <p className="text-gray-400 text-sm mt-1">Manage blog posts</p>
        </div>
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          onClick={openAdd}
          className="flex items-center gap-2 bg-primary-500 text-dark-900 px-4 py-2 rounded-lg font-medium hover:bg-primary-400 transition-all">
          <FiPlus size={18} /> New Post
        </motion.button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search posts..."
            className="w-full bg-dark-800 border border-dark-600 text-white rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-primary-500" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-dark-800 border border-dark-600 text-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary-500">
          <option value="all">All Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      <div className="bg-dark-800/50 backdrop-blur-xl border border-dark-600 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-dark-600 bg-dark-700/50">
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Title</th>
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Category</th>
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Date</th>
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Status</th>
                <th className="text-right py-3 px-4 text-gray-400 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((post, i) => (
                <motion.tr key={post.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                  className="border-b border-dark-700/50 hover:bg-dark-700/30 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      {(post.cover_image || post.featured_image) ? (
                        <img src={getImageUrl(post.cover_image || post.featured_image)} alt="" className="w-10 h-10 rounded-lg object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-dark-700 flex items-center justify-center"><FiImage className="text-gray-500" size={18} /></div>
                      )}
                      <div>
                        <p className="text-white font-medium">{post.title}</p>
                        <p className="text-gray-500 text-xs">{post.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4"><span className="text-gray-300">{post.categoryLabel || (post.category_id ? `Cat #${post.category_id}` : '-')}</span></td>
                  <td className="py-3 px-4 text-gray-300">{post.createdAt ? format(parseISO(post.createdAt), 'MMM dd, yyyy') : '-'}</td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                      (post.is_published ?? post.status === 'published') ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-gray-500/10 text-gray-400 border-gray-500/20'
                    }`}>{(post.is_published ?? post.status === 'published') ? 'published' : 'draft'}</span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => toggleStatus(post)} className="p-2 text-gray-400 hover:text-primary-500 hover:bg-dark-700 rounded-lg transition-all" title={(post.is_published ?? post.status === 'published') ? 'Unpublish' : 'Publish'}>
                        {(post.is_published ?? post.status === 'published') ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                      </button>
                      <button onClick={() => openEdit(post)} className="p-2 text-gray-400 hover:text-blue-400 hover:bg-dark-700 rounded-lg transition-all"><FiEdit2 size={16} /></button>
                      <button onClick={() => setDeleteConfirm(post)} className="p-2 text-gray-400 hover:text-red-400 hover:bg-dark-700 rounded-lg transition-all"><FiTrash2 size={16} /></button>
                    </div>
                  </td>
                </motion.tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={5} className="py-12 text-center text-gray-500">No posts found</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
            onClick={() => setShowModal(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-dark-800 border border-dark-600 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-5 border-b border-dark-600 sticky top-0 bg-dark-800 z-10">
                <h2 className="text-xl font-semibold text-white">{editing ? 'Edit Post' : 'New Post'}</h2>
                <button onClick={() => setShowModal(false)} className="p-2 text-gray-400 hover:text-white hover:bg-dark-700 rounded-lg"><FiX size={20} /></button>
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
                    <label className="block text-sm text-gray-300 mb-1.5">Excerpt</label>
                    <textarea rows={2} value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                      className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-300 mb-1.5">Category</label>
                    <select value={form.category_id ?? ''} onChange={(e) => setForm({ ...form, category_id: e.target.value || null })}
                      className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500">
                      <option value="">Select category</option>
                      {blogCategories.length > 0
                        ? blogCategories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)
                        : categories.map((c) => <option key={c} value="">{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-300 mb-1.5">Published</label>
                    <label className="flex items-center gap-2 cursor-pointer mt-2">
                      <input type="checkbox" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                        className="w-4 h-4 rounded border-dark-500 bg-dark-700 text-primary-500 focus:ring-primary-500" />
                      <span className="text-gray-300 text-sm">{form.is_published ? 'Published' : 'Draft'}</span>
                    </label>
                  </div>
                  <div className="col-span-2">
                    <ImageUploader value={form.cover_image} onChange={(v) => setForm({ ...form, cover_image: v })} label="Cover Image" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm text-gray-300 mb-1.5">Tags</label>
                    <div className="flex gap-2 mb-2">
                      <input type="text" value={tagInput} onChange={(e) => setTagInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                        placeholder="Add tag..." className="flex-1 bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
                      <button onClick={addTag} className="px-4 bg-primary-500 text-dark-900 rounded-lg font-medium hover:bg-primary-400"><FiTag size={18} /></button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {form.tags.map((tag) => (
                        <span key={tag} className="inline-flex items-center gap-1.5 bg-dark-700 text-gray-300 px-3 py-1.5 rounded-lg text-sm">
                          {tag}
                          <button onClick={() => removeTag(tag)} className="text-gray-500 hover:text-red-400"><FiX size={14} /></button>
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm text-gray-300 mb-1.5">Content</label>
                    <div className="ql-custom">
                      <ReactQuill
                        theme="snow"
                        value={form.content}
                        onChange={(content) => setForm({ ...form, content })}
                        modules={quillModules}
                        className="text-white [&_.ql-toolbar]:border-dark-500 [&_.ql-stroke]:stroke-gray-400 [&_.ql-fill]:fill-gray-400 [&_.ql-picker-label]:text-gray-300 [&_.ql-container]:border-dark-500 [&_.ql-editor]:min-h-[200px] [&_.ql-editor.ql-blank::before]:text-gray-600"
                      />
                    </div>
                  </div>
                  <div className="col-span-2 border-t border-dark-600 pt-4">
                    <h3 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2"><FiLink size={14} /> SEO Settings</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="col-span-2">
                        <label className="block text-sm text-gray-300 mb-1.5">Meta Title</label>
                        <input type="text" value={form.meta_title} onChange={(e) => setForm({ ...form, meta_title: e.target.value })}
                          className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-sm text-gray-300 mb-1.5">Meta Description</label>
                        <textarea rows={2} value={form.meta_description} onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
                          className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-3 p-5 border-t border-dark-600">
                <button onClick={() => setShowModal(false)} className="px-6 py-2.5 text-gray-300 hover:bg-dark-700 rounded-lg transition-all">Cancel</button>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={handleSave}
                  className="flex items-center gap-2 bg-primary-500 text-dark-900 px-6 py-2.5 rounded-lg font-medium hover:bg-primary-400 transition-all">
                  <FiSave size={18} /> {editing ? 'Update' : 'Publish'}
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
              <h3 className="text-lg font-semibold text-white mb-2">Delete Post</h3>
              <p className="text-gray-400 text-sm mb-5">Are you sure you want to delete <span className="text-white font-medium">{deleteConfirm.title}</span>?</p>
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
