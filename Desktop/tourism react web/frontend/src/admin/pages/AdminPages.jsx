import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'
import {
  FiPlus, FiEdit2, FiTrash2, FiSearch, FiEye, FiEyeOff,
  FiX, FiSave, FiLink, FiImage, FiGlobe, FiLayout,
  FiType, FiEdit3, FiInfo, FiMail, FiStar, FiGrid,
  FiUsers, FiUpload, FiCalendar,
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import api, { settingsAPI, mediaAPI } from '../../services/api'
import ImageUploader from '../../components/admin/ImageUploader'
import { getImageUrl } from '../../utils/helpers'

const BUILTIN_PAGES = [
  {
    id: 'home', title: 'Home Page', icon: FiGlobe, slug: '/',
    sections: {
      hero: { label: 'Hero Section', icon: FiType, fields: [
        { key: 'page_home_hero_title', label: 'Hero Title', type: 'text' },
        { key: 'page_home_hero_subtitle', label: 'Hero Subtitle', type: 'textarea' },
        { key: 'page_home_hero_cta', label: 'Hero Button Text', type: 'text' },
        { key: 'page_home_hero_bg', label: 'Hero Background Image', type: 'image' },
      ]},
      about: { label: 'About Preview Section', icon: FiInfo, fields: [
        { key: 'page_home_about_image', label: 'About Section Image', type: 'image' },
      ]},
      packages: { label: 'Packages Section', icon: FiStar, fields: [
        { key: 'page_home_packages_title', label: 'Section Title', type: 'text' },
        { key: 'page_home_packages_subtitle', label: 'Section Subtitle', type: 'text' },
      ]},
      testimonials: { label: 'Testimonials Section', icon: FiStar, fields: [
        { key: 'page_home_testimonials_title', label: 'Section Title', type: 'text' },
        { key: 'page_home_testimonials_subtitle', label: 'Section Subtitle', type: 'text' },
        { key: 'page_home_testimonials_bg', label: 'Section Background Image', type: 'image' },
      ]},
      gallery: { label: 'Gallery Section', icon: FiImage, fields: [
        { key: 'page_home_gallery_title', label: 'Section Title', type: 'text' },
        { key: 'page_home_gallery_subtitle', label: 'Section Subtitle', type: 'text' },
      ]},
      faq: { label: 'FAQ Section', icon: FiEdit3, fields: [
        { key: 'page_home_faq_title', label: 'Section Title', type: 'text' },
        { key: 'page_home_faq_subtitle', label: 'Section Subtitle', type: 'text' },
      ]},
      cta: { label: 'Call To Action Section', icon: FiStar, fields: [
        { key: 'page_home_cta_bg', label: 'CTA Background Image', type: 'image' },
      ]},
      process: { label: 'How It Works Section', icon: FiGrid, fields: [
        { key: 'page_home_process_title', label: 'Section Title', type: 'text' },
        { key: 'page_home_process_subtitle', label: 'Section Subtitle', type: 'textarea' },
      ]},
    },
  },
  {
    id: 'about', title: 'About Page', icon: FiInfo, slug: '/about',
    sections: {
      hero: { label: 'Hero Section', icon: FiType, fields: [
        { key: 'page_about_hero_title', label: 'Hero Title', type: 'text' },
        { key: 'page_about_hero_subtitle', label: 'Hero Subtitle', type: 'textarea' },
        { key: 'page_about_hero_bg', label: 'Hero Background Image', type: 'image' },
      ]},
      story: { label: 'Story Section', icon: FiEdit3, fields: [
        { key: 'page_about_story_title', label: 'Story Title', type: 'text' },
        { key: 'page_about_story_text', label: 'Story Text', type: 'longtext' },
        { key: 'page_about_story_image', label: 'Story Image', type: 'image' },
      ]},
      mission: { label: 'Mission & Vision', icon: FiStar, fields: [
        { key: 'page_about_mission_text', label: 'Mission Text', type: 'textarea' },
        { key: 'page_about_vision_text', label: 'Vision Text', type: 'textarea' },
      ]},
      stats: { label: 'Stats Section', icon: FiGrid, fields: [
        { key: 'page_about_stats_title', label: 'Section Title', type: 'text' },
        { key: 'page_about_stats_bg', label: 'Stats Background Image', type: 'image' },
      ]},
      team: { label: 'Team Section', icon: FiUsers, fields: [
        { key: 'page_about_team_title', label: 'Section Title', type: 'text' },
        { key: 'page_about_team_subtitle', label: 'Section Subtitle', type: 'textarea' },
      ]},
      cta: { label: 'Call to Action', icon: FiEdit3, fields: [
        { key: 'page_about_cta_title', label: 'CTA Title', type: 'text' },
        { key: 'page_about_cta_text', label: 'CTA Text', type: 'textarea' },
        { key: 'page_about_cta_bg', label: 'CTA Background Image', type: 'image' },
      ]},
    },
  },
  {
    id: 'contact', title: 'Contact Page', icon: FiMail, slug: '/contact',
    sections: {
      hero: { label: 'Hero Section', icon: FiType, fields: [
        { key: 'page_contact_hero_title', label: 'Hero Title', type: 'text' },
        { key: 'page_contact_hero_subtitle', label: 'Hero Subtitle', type: 'textarea' },
        { key: 'page_contact_hero_bg', label: 'Hero Background Image', type: 'image' },
      ]},
      form: { label: 'Form Section', icon: FiEdit3, fields: [
        { key: 'page_contact_form_title', label: 'Form Title', type: 'text' },
        { key: 'page_contact_info_title', label: 'Contact Info Title', type: 'text' },
      ]},
    },
  },
  {
    id: 'packages', title: 'Packages Page', icon: FiStar, slug: '/packages',
    sections: {
      hero: { label: 'Hero Section', icon: FiType, fields: [
        { key: 'page_packages_hero_title', label: 'Hero Title', type: 'text' },
        { key: 'page_packages_hero_subtitle', label: 'Hero Subtitle', type: 'textarea' },
        { key: 'page_packages_hero_bg', label: 'Hero Background Image', type: 'image' },
      ]},
    },
  },
  {
    id: 'blog', title: 'Blog Page', icon: FiEdit3, slug: '/blog',
    sections: {
      hero: { label: 'Hero Section', icon: FiType, fields: [
        { key: 'page_blog_hero_title', label: 'Hero Title', type: 'text' },
        { key: 'page_blog_hero_subtitle', label: 'Hero Subtitle', type: 'textarea' },
        { key: 'page_blog_hero_bg', label: 'Hero Background Image', type: 'image' },
      ]},
    },
  },
  {
    id: 'gallery', title: 'Gallery Page', icon: FiImage, slug: '/gallery',
    sections: {
      hero: { label: 'Hero Section', icon: FiType, fields: [
        { key: 'page_gallery_hero_title', label: 'Hero Title', type: 'text' },
        { key: 'page_gallery_hero_subtitle', label: 'Hero Subtitle', type: 'textarea' },
        { key: 'page_gallery_hero_bg', label: 'Hero Background Image', type: 'image' },
      ]},
    },
  },
  {
    id: 'booking', title: 'Booking Page', icon: FiCalendar, slug: '/booking',
    sections: {
      hero: { label: 'Hero Section', icon: FiType, fields: [
        { key: 'page_booking_hero_title', label: 'Hero Title', type: 'text' },
        { key: 'page_booking_hero_subtitle', label: 'Hero Subtitle', type: 'textarea' },
        { key: 'page_booking_hero_bg', label: 'Hero Background Image', type: 'image' },
      ]},
    },
  },
  {
    id: 'footer', title: 'Footer', icon: FiLayout, slug: null,
    sections: {
      main: { label: 'Footer Content', icon: FiEdit3, fields: [
        { key: 'page_footer_about_text', label: 'About Text', type: 'longtext' },
        { key: 'page_footer_copyright', label: 'Copyright Text', type: 'text' },
      ]},
    },
  },
]

const DEFAULT_VALUES = {
  page_home_hero_title: 'Soar Above the Magic of Marrakech',
  page_home_hero_subtitle: 'Experience the ultimate luxury hot air balloon adventure over the Red City',
  page_home_hero_cta: 'Book Your Flight',
  page_home_hero_bg: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80',
  page_home_about_image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800&q=80',
  page_home_cta_bg: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80',
  page_home_process_title: 'How It Works',
  page_home_process_subtitle: 'Your journey to the skies in three simple steps',
  page_home_testimonials_bg: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80',
  page_home_packages_title: 'Our Premium Packages',
  page_home_packages_subtitle: 'Choose your perfect experience from our curated selection',
  page_home_testimonials_title: 'What Our Guests Say',
  page_home_testimonials_subtitle: 'Read why travelers from around the world choose us',
  page_home_gallery_title: 'Captured Moments',
  page_home_gallery_subtitle: 'A glimpse into the magic of Marrakech from above',
  page_home_faq_title: 'Frequently Asked Questions',
  page_home_faq_subtitle: 'Everything you need to know before your flight',
  page_about_hero_title: 'About Us',
  page_about_hero_subtitle: "Discover the story behind Marrakech's premier balloon experience",
  page_about_hero_bg: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80',
  page_about_story_image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=800&q=80',
  page_about_stats_bg: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80',
  page_about_cta_bg: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80',
  page_about_story_title: 'Our Story',
  page_about_story_text: 'What began as a passion for aviation and Morocco\'s breathtaking landscapes has grown into Marrakech\'s most prestigious balloon experience. Every flight is a carefully orchestrated journey blending luxury, safety, and the timeless wonder of floating above the Red City as the sun rises over the Atlas Mountains.',
  page_about_mission_text: 'To provide every guest with an unforgettable aerial experience that combines luxury, safety, and the natural wonder of Marrakech\'s landscapes from a perspective few have ever seen.',
  page_about_vision_text: 'To be the world\'s most beloved hot air balloon experience, setting the global standard for luxury, safety, and environmental stewardship in aerial tourism.',
  page_about_stats_title: 'By the Numbers',
  page_about_team_title: 'Meet Our Team',
  page_about_team_subtitle: 'The passionate people behind your experience',
  page_about_cta_title: 'Ready to Soar Above Marrakech?',
  page_about_cta_text: 'Book your luxury hot air balloon experience today and create memories that will last a lifetime.',
  page_contact_hero_title: 'Get In Touch',
  page_contact_hero_subtitle: 'We\'d love to hear from you. Whether you have a question about our packages, need help planning your visit, or just want to say hello.',
  page_contact_hero_bg: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80',
  page_packages_hero_title: 'Our Premium Packages',
  page_packages_hero_subtitle: 'Choose your perfect adventure above the Red City',
  page_packages_hero_bg: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80',
  page_blog_hero_title: 'Our Blog',
  page_blog_hero_subtitle: 'Stories, guides, and insights from above Marrakech',
  page_blog_hero_bg: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1920&q=80',
  page_gallery_hero_title: 'Gallery',
  page_gallery_hero_subtitle: 'Captured moments from above the Red City',
  page_gallery_hero_bg: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80',
  page_booking_hero_title: 'Book Your Experience',
  page_booking_hero_subtitle: 'Reserve your luxury hot air balloon adventure',
  page_booking_hero_bg: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80',
  page_contact_form_title: 'Send Us a Message',
  page_contact_info_title: 'Contact Information',
  page_footer_about_text: 'Marrakech Montgolfière offers luxury hot air balloon experiences over the enchanting city of Marrakech, providing unforgettable memories with world-class service.',
  page_footer_copyright: '\u00a9 2025 Marrakech Montgolfière. All rights reserved.',
}

const emptyPage = {
  title: '', slug: '', content: '', cover_image: '',
  meta_title: '', meta_description: '', is_published: false,
}

const quillModules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['link', 'image', 'blockquote'],
    ['clean'],
  ],
}

export default function AdminPages() {
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [builtinValues, setBuiltinValues] = useState({ ...DEFAULT_VALUES })
  const [existingKeys, setExistingKeys] = useState(new Set())
  const [customPages, setCustomPages] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editingType, setEditingType] = useState(null)
  const [editingBuiltin, setEditingBuiltin] = useState(null)
  const [editingCustom, setEditingCustom] = useState(null)
  const [form, setForm] = useState(emptyPage)
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    Promise.all([loadBuiltinContent(), loadCustomPages()])
  }, [])

  const loadBuiltinContent = async () => {
    try {
      const { data } = await settingsAPI.getAll()
      if (Array.isArray(data)) {
        setExistingKeys(new Set(data.map(s => s.key)))
        const valuesByKey = Object.fromEntries(data.map(s => [s.key, s.value ?? '']))
        setBuiltinValues(prev => {
          const next = { ...prev }
          for (const [key, val] of Object.entries(valuesByKey)) {
            next[key] = val
          }
          return next
        })
      }
    } catch { }
  }

  const loadCustomPages = async () => {
    try {
      const { data } = await api.get('/pages')
      setCustomPages(data.data || data || [])
    } catch {
      setCustomPages([])
    } finally {
      setLoading(false)
    }
  }

  const openEditBuiltin = (pageId) => {
    setEditingType('builtin')
    setEditingBuiltin(pageId)
    setEditingCustom(null)
    setForm(emptyPage)
    setShowModal(true)
  }

  const openAddCustom = () => {
    setEditingType('custom')
    setEditingBuiltin(null)
    setEditingCustom(null)
    setForm(emptyPage)
    setShowModal(true)
  }

  const openEditCustom = (page) => {
    setEditingType('custom')
    setEditingBuiltin(null)
    setEditingCustom(page)
    setForm({
      title: page.title || '', slug: page.slug || '', content: page.content || '',
      cover_image: page.cover_image || '',
      meta_title: page.meta_title || '', meta_description: page.meta_description || '',
      is_published: page.is_published ?? page.published ?? false,
    })
    setShowModal(true)
  }

  const handleSaveBuiltin = async (pageId) => {
    setSaving(true)
    try {
      const builtinPage = BUILTIN_PAGES.find(p => p.id === pageId)
      const keys = []
      for (const section of Object.values(builtinPage.sections)) {
        for (const field of section.fields) keys.push(field.key)
      }
      for (const key of keys) {
        const payload = { value: String(builtinValues[key] ?? ''), group: `page_${pageId}`, is_public: true }
        if (existingKeys.has(key)) {
          await settingsAPI.update(key, payload)
        } else {
          await settingsAPI.create({ key, ...payload })
          setExistingKeys(prev => new Set(prev).add(key))
        }
      }
      toast.success(`${builtinPage.title} content saved`)
      setShowModal(false)
    } catch (err) {
      toast.error(err.response?.data?.detail || err.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const handleSaveCustom = async () => {
    if (!form.title) { toast.error('Title is required'); return }
    setSaving(true)
    try {
      if (editingCustom) {
        await api.put(`/pages/${editingCustom.id}`, form)
      } else {
        await api.post('/pages', form)
      }
      const key = `page_cover_${form.slug}`
      const payload = { value: form.cover_image || '', group: 'pages', is_public: true }
      if (form.cover_image) {
        if (existingKeys.has(key)) {
          await settingsAPI.update(key, payload)
        } else {
          await settingsAPI.create({ key, ...payload })
          setExistingKeys(prev => new Set(prev).add(key))
        }
      }
      toast.success(editingCustom ? 'Page updated' : 'Page created')
      setShowModal(false)
      loadCustomPages()
    } catch (err) {
      toast.error(err.response?.data?.detail || err.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    try { await api.delete(`/pages/${id}`) } catch { }
    setCustomPages(prev => prev.filter(p => p.id !== id))
    setDeleteConfirm(null)
    toast.success('Page deleted')
  }

  const togglePublished = async (page) => {
    const newVal = !(page.is_published ?? page.published)
    try { await api.put(`/pages/${page.id}`, { is_published: newVal }) } catch { }
    setCustomPages(prev => prev.map(p => (p.id === page.id ? { ...p, is_published: newVal, published: newVal } : p)))
    toast.success(newVal ? 'Page published' : 'Page unpublished')
  }

  let allPages = []
  if (filter !== 'custom') {
    allPages.push(...BUILTIN_PAGES.map(p => ({ ...p, type: 'builtin', is_published: true })))
  }
  if (filter !== 'builtin') {
    allPages.push(...customPages.map(p => ({
      id: p.id, title: p.title, slug: p.slug, type: 'custom',
      is_published: p.is_published ?? p.published ?? false,
      createdAt: p.createdAt, icon: null,
    })))
  }

  const filtered = allPages.filter(p =>
    p.title?.toLowerCase().includes(search.toLowerCase()) ||
    (p.slug && String(p.slug).toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-playfair text-white">All Pages</h1>
          <p className="text-gray-400 text-sm mt-1">Manage every page on your website</p>
        </div>
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          onClick={openAddCustom}
          className="flex items-center gap-2 bg-primary-500 text-dark-900 px-4 py-2 rounded-lg font-medium hover:bg-primary-400 transition-all">
          <FiPlus size={18} /> New Page
        </motion.button>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-dark-700 pb-2">
        {[
          { id: 'all', label: 'All Pages' },
          { id: 'builtin', label: 'Built-in Pages' },
          { id: 'custom', label: 'Custom Pages' },
        ].map(tab => (
          <button key={tab.id} onClick={() => setFilter(tab.id)}
            className={`px-4 py-2.5 rounded-t-lg text-sm font-medium transition-all ${filter === tab.id ? 'bg-dark-800 text-primary-500 border border-dark-600 border-b-transparent' : 'text-gray-400 hover:text-gray-200'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      <div className="relative max-w-md">
        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search pages..."
          className="w-full bg-dark-800 border border-dark-600 text-white rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-primary-500" />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-2 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-dark-800/50 backdrop-blur-xl border border-dark-600 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-dark-600 bg-dark-700/50">
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Page</th>
                <th className="text-left py-3 px-4 text-gray-400 font-medium">URL</th>
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Type</th>
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Status</th>
                <th className="text-right py-3 px-4 text-gray-400 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((page, i) => (
                <motion.tr key={`${page.type}-${page.id}`}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                  className="border-b border-dark-700/50 hover:bg-dark-700/30 transition-colors">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      {page.icon && <page.icon size={16} className="text-primary-400" />}
                      <span className="text-white font-medium">{page.title}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-gray-400">
                    {page.slug != null
                      ? <span className="font-mono text-xs">{page.slug}</span>
                      : <span className="text-gray-600">-</span>}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${page.type === 'builtin' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-purple-500/10 text-purple-400 border-purple-500/20'}`}>
                      {page.type === 'builtin' ? 'Built-in' : 'Custom'}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${page.is_published ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-gray-500/10 text-gray-400 border-gray-500/20'}`}>
                      {page.is_published ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-2">
                      {page.type === 'builtin' ? (
                        <button onClick={() => openEditBuiltin(page.id)}
                          className="flex items-center gap-1.5 p-2 text-gray-400 hover:text-blue-400 hover:bg-dark-700 rounded-lg transition-all"
                          title="Edit sections">
                          <FiEdit2 size={14} /> <span className="text-xs">Edit Sections</span>
                        </button>
                      ) : (
                        <>
                          <button onClick={() => togglePublished(page)}
                            className="p-2 text-gray-400 hover:text-primary-500 hover:bg-dark-700 rounded-lg transition-all"
                            title={page.is_published ? 'Unpublish' : 'Publish'}>
                            {page.is_published ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                          </button>
                          <button onClick={() => openEditCustom(customPages.find(p => String(p.id) === String(page.id)))}
                            className="p-2 text-gray-400 hover:text-blue-400 hover:bg-dark-700 rounded-lg transition-all"
                            title="Edit page">
                            <FiEdit2 size={16} />
                          </button>
                          <button onClick={() => setDeleteConfirm(page)}
                            className="p-2 text-gray-400 hover:text-red-400 hover:bg-dark-700 rounded-lg transition-all"
                            title="Delete page">
                            <FiTrash2 size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="py-12 text-center text-gray-500">No pages found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
            onClick={() => setShowModal(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              onClick={e => e.stopPropagation()}
              className="bg-dark-800 border border-dark-600 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-5 border-b border-dark-600 sticky top-0 bg-dark-800 z-10">
                <h2 className="text-xl font-semibold text-white">
                  {editingType === 'builtin'
                    ? `Edit ${BUILTIN_PAGES.find(p => p.id === editingBuiltin)?.title || ''}`
                    : editingCustom ? 'Edit Custom Page' : 'New Custom Page'}
                </h2>
                <button onClick={() => setShowModal(false)} className="p-2 text-gray-400 hover:text-white hover:bg-dark-700 rounded-lg">
                  <FiX size={20} />
                </button>
              </div>
              <div className="p-5 space-y-6">
                {editingType === 'builtin' && editingBuiltin ? (
                  <BuiltinEditor pageId={editingBuiltin} values={builtinValues} setValues={setBuiltinValues} />
                ) : (
                  <CustomEditor form={form} setForm={setForm} />
                )}
              </div>
              <div className="flex justify-end gap-3 p-5 border-t border-dark-600">
                <button onClick={() => setShowModal(false)}
                  className="px-6 py-2.5 text-gray-300 hover:bg-dark-700 rounded-lg transition-all">
                  Cancel
                </button>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  disabled={saving}
                  onClick={() => editingType === 'builtin' ? handleSaveBuiltin(editingBuiltin) : handleSaveCustom()}
                  className="flex items-center gap-2 bg-primary-500 text-dark-900 px-6 py-2.5 rounded-lg font-medium hover:bg-primary-400 transition-all disabled:opacity-50">
                  {saving ? (
                    <div className="w-4 h-4 border-2 border-dark-900/30 border-t-dark-900 rounded-full animate-spin" />
                  ) : <FiSave size={18} />}
                  Save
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
              onClick={e => e.stopPropagation()} className="bg-dark-800 border border-dark-600 rounded-xl p-6 w-full max-w-sm">
              <h3 className="text-lg font-semibold text-white mb-2">Delete Page</h3>
              <p className="text-gray-400 text-sm mb-5">
                Are you sure you want to delete <span className="text-white font-medium">{deleteConfirm.title}</span>?
              </p>
              <div className="flex justify-end gap-3">
                <button onClick={() => setDeleteConfirm(null)}
                  className="px-4 py-2 text-gray-300 hover:bg-dark-700 rounded-lg transition-all">Cancel</button>
                <button onClick={() => handleDelete(deleteConfirm.id)}
                  className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all">Delete</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function BuiltinEditor({ pageId, values, setValues }) {
  const pageDef = BUILTIN_PAGES.find(p => p.id === pageId)
  if (!pageDef) return null

  const updateField = (key, value) => {
    setValues(prev => ({ ...prev, [key]: value }))
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {Object.entries(pageDef.sections).map(([sectionId, section]) => (
        <div key={sectionId}>
          <h3 className="text-primary-400 font-semibold mb-3 flex items-center gap-2 border-b border-dark-600 pb-2">
            <section.icon size={16} /> {section.label}
          </h3>
          <div className="grid gap-4">
            {section.fields.map(field => (
              <div key={field.key}>
                <label className="block text-sm text-gray-300 mb-1.5 font-medium">{field.label}</label>
                {field.type === 'image' ? (
                  <ImageUploader value={values[field.key] ?? ''}
                    onChange={(val) => updateField(field.key, val)} />
                ) : field.type === 'textarea' ? (
                  <textarea rows={4} value={values[field.key] ?? ''}
                    onChange={e => updateField(field.key, e.target.value)}
                    className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500 resize-y min-h-[100px]" />
                ) : field.type === 'longtext' ? (
                  <textarea rows={6} value={values[field.key] ?? ''}
                    onChange={e => updateField(field.key, e.target.value)}
                    className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500 resize-y min-h-[150px]" />
                ) : (
                  <input type="text" value={values[field.key] ?? ''}
                    onChange={e => updateField(field.key, e.target.value)}
                    className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function CustomEditor({ form, setForm }) {
  const quillRef = useRef(null)
  const [mediaOpen, setMediaOpen] = useState(false)
  const [mediaGallery, setMediaGallery] = useState([])
  const [mediaTarget, setMediaTarget] = useState('cover')

  const loadMedia = async () => {
    try {
      const { data } = await mediaAPI.getAll()
      setMediaGallery(data || [])
    } catch { }
  }

  const openMedia = (target) => {
    setMediaTarget(target)
    setMediaOpen(true)
    loadMedia()
  }

  const selectMedia = (item) => {
    const url = getImageUrl(item.file_path)
    if (mediaTarget === 'cover') {
      setForm({ ...form, cover_image: url })
    }
    setMediaOpen(false)
  }

  const insertToContent = (url) => {
    const quill = quillRef.current?.getEditor()
    if (quill) {
      const range = quill.getSelection(true)
      quill.insertEmbed(range.index, 'image', url)
      quill.setSelection(range.index + 1)
    } else {
      setForm({ ...form, content: form.content + `<p><img src="${url}" alt=""/></p>` })
    }
    setMediaOpen(false)
  }

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="col-span-2 sm:col-span-1">
        <label className="block text-sm text-gray-300 mb-1.5">Page Title</label>
        <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
          className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
      </div>
      <div className="col-span-2 sm:col-span-1">
        <label className="block text-sm text-gray-300 mb-1.5">Slug (URL)</label>
        <input type="text" value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value })}
          placeholder="my-custom-page"
          className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
        <p className="text-gray-600 text-xs mt-1">The page will be available at /{form.slug || 'slug'}</p>
      </div>
      <div className="col-span-2">
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-sm text-gray-300 font-medium">Content</label>
          <button onClick={() => openMedia('content')}
            className="flex items-center gap-1.5 text-xs text-primary-400 hover:text-primary-300 transition-colors">
            <FiImage size={12} /> Browse Images
          </button>
        </div>
        <ReactQuill ref={quillRef} theme="snow" value={form.content} onChange={c => setForm({ ...form, content: c })}
          modules={quillModules}
          className="text-white [&_.ql-toolbar]:border-dark-500 [&_.ql-stroke]:stroke-gray-400 [&_.ql-fill]:fill-gray-400 [&_.ql-picker-label]:text-gray-300 [&_.ql-container]:border-dark-500 [&_.ql-editor]:min-h-[250px] [&_.ql-editor.ql-blank::before]:text-gray-600" />
      </div>
      <div className="col-span-2">
        <ImageUploader label="Cover Image" value={form.cover_image}
          onChange={(val) => setForm({ ...form, cover_image: val })} />
        <button onClick={() => openMedia('cover')}
          className="mt-2 flex items-center gap-1.5 text-xs text-primary-400 hover:text-primary-300 transition-colors">
          <FiGrid size={12} /> Browse uploaded images
        </button>
      </div>
      <div className="col-span-2 flex items-center gap-3">
        <input type="checkbox" id="cp-published" checked={form.is_published}
          onChange={e => setForm({ ...form, is_published: e.target.checked })}
          className="w-4 h-4 rounded border-dark-500 bg-dark-700 text-primary-500 focus:ring-primary-500" />
        <label htmlFor="cp-published" className="text-sm text-gray-300">Published (will appear in website navigation)</label>
      </div>
      <div className="col-span-2 border-t border-dark-600 pt-4">
        <h3 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2"><FiLink size={14} /> SEO Settings</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className="block text-sm text-gray-300 mb-1.5">Meta Title</label>
            <input type="text" value={form.meta_title} onChange={e => setForm({ ...form, meta_title: e.target.value })}
              className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
          </div>
          <div className="col-span-2">
            <label className="block text-sm text-gray-300 mb-1.5">Meta Description</label>
            <textarea rows={2} value={form.meta_description} onChange={e => setForm({ ...form, meta_description: e.target.value })}
              className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
          </div>
        </div>
      </div>

      <AnimatePresence>
        {mediaOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60"
            onClick={() => setMediaOpen(false)}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              onClick={e => e.stopPropagation()}
              className="bg-dark-800 border border-dark-600 rounded-2xl w-full max-w-3xl max-h-[80vh] overflow-y-auto">
              <div className="flex items-center justify-between p-5 border-b border-dark-600 sticky top-0 bg-dark-800 z-10">
                <h3 className="text-lg font-semibold text-white">Select Image</h3>
                <button onClick={() => setMediaOpen(false)} className="p-2 text-gray-400 hover:text-white hover:bg-dark-700 rounded-lg">
                  <FiX size={20} />
                </button>
              </div>
              <div className="p-5">
                {mediaGallery.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    <FiImage size={40} className="mx-auto mb-3 opacity-30" />
                    <p>No images uploaded yet. Use the Upload button to add images.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
                    {mediaGallery.map((item) => (
                      <button key={item.id} onClick={() => mediaTarget === 'content' ? insertToContent(getImageUrl(item.file_path)) : selectMedia(item)}
                        className="group relative aspect-video rounded-lg overflow-hidden border border-dark-600 hover:border-primary-500 transition-all">
                        <img src={getImageUrl(item.file_path)} alt={item.alt_text || ''}
                          className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center">
                          <span className="text-white text-xs opacity-0 group-hover:opacity-100 transition-all">
                            {mediaTarget === 'content' ? 'Insert' : 'Select'}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
