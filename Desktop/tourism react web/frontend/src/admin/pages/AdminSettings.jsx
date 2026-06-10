import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  FiSave, FiGlobe, FiPhone, FiShare2, FiSearch, FiMail, FiDroplet,
  FiImage, FiSun, FiMoon, FiMonitor,
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import { settingsAPI } from '../../services/api'
import ImageUploader from '../../components/admin/ImageUploader'
import { useSettings } from '../../context/SettingsContext'

const FONT_OPTIONS = [
  { value: 'Playfair Display', label: 'Playfair Display (Elegant)' },
  { value: 'Cormorant Garamond', label: 'Cormorant Garamond (Classic)' },
  { value: 'Montserrat', label: 'Montserrat (Modern)' },
  { value: 'Inter', label: 'Inter (Clean)' },
  { value: 'Lora', label: 'Lora (Readable)' },
  { value: 'Cinzel', label: 'Cinzel (Luxury)' },
  { value: 'Raleway', label: 'Raleway (Thin)' },
  { value: 'Noto Naskh Arabic', label: 'Noto Naskh Arabic' },
]

const FONT_SIZE_OPTIONS = [
  { value: 'sm', label: 'Small' },
  { value: 'base', label: 'Medium (Default)' },
  { value: 'lg', label: 'Large' },
  { value: 'xl', label: 'Extra Large' },
]

const tabs = [
  { id: 'general', label: 'General', icon: FiGlobe },
  { id: 'appearance', label: 'Appearance', icon: FiDroplet },
  { id: 'contact', label: 'Contact', icon: FiPhone },
  { id: 'social', label: 'Social', icon: FiShare2 },
  { id: 'seo', label: 'SEO', icon: FiSearch },
  { id: 'email', label: 'Email', icon: FiMail },
]

const defaultSettings = {
  general: { site_name: 'Marrakech Balloon Tourism', site_description: 'Luxury hot air balloon experiences in Marrakech', site_logo: '', site_favicon: '' },
  appearance: { theme: 'light', primary_color: '#F97316', secondary_color: '#1A1A1A', font_heading: 'Playfair Display', font_body: 'Montserrat', heading_font_size: 'base', body_font_size: 'base' },
  contact: { phone: '+212 6 00 00 00 00', email: 'info@marrakechballoon.com', address: 'Marrakech, Morocco', whatsapp: '+212 6 00 00 00 00' },
  social: { instagram: '', facebook: '', twitter: '', youtube: '', tripadvisor: '' },
  seo: { meta_title: 'Marrakech Balloon Tourism - Luxury Hot Air Balloon Rides', meta_description: 'Experience the magic of Marrakech from above with our luxury hot air balloon tours.', meta_keywords: 'marrakech, balloon, hot air balloon, luxury, tourism', google_site_verification: '' },
  email: { smtp_host: '', smtp_port: '587', smtp_user: '', smtp_pass: '', from_email: 'noreply@marrakechballoon.com', from_name: 'Marrakech Balloon' },
}

const settingKeyMap = {
  general: {
    site_name: 'site_name',
    site_description: 'site_description',
    site_logo: 'site_logo',
    site_favicon: 'site_favicon',
  },
  appearance: {
    theme: 'site_theme',
    primary_color: 'primary_color',
    secondary_color: 'secondary_color',
    font_heading: 'font_heading',
    font_body: 'font_body',
    heading_font_size: 'heading_font_size',
    body_font_size: 'body_font_size',
  },
  contact: {
    phone: 'contact_phone',
    email: 'contact_email',
    address: 'address',
    whatsapp: 'whatsapp_number',
  },
  social: {
    instagram: 'instagram_url',
    facebook: 'facebook_url',
    twitter: 'twitter_url',
    youtube: 'youtube_url',
    tripadvisor: 'tripadvisor_url',
  },
  seo: {
    meta_title: 'meta_title',
    meta_description: 'meta_description',
    meta_keywords: 'meta_keywords',
    google_site_verification: 'google_site_verification',
  },
  email: {
    smtp_host: 'smtp_host',
    smtp_port: 'smtp_port',
    smtp_user: 'smtp_user',
    smtp_pass: 'smtp_pass',
    from_email: 'from_email',
    from_name: 'from_name',
  },
}

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState('general')
  const [settings, setSettings] = useState(defaultSettings)
  const [existingKeys, setExistingKeys] = useState(new Set())
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const { reload } = useSettings()

  useEffect(() => { loadSettings() }, [])

  const loadSettings = async () => {
    try {
      const { data } = await settingsAPI.getAll()
      if (Array.isArray(data) && data.length) {
        const valuesByKey = Object.fromEntries(data.map((item) => [item.key, item.value ?? '']))
        setExistingKeys(new Set(data.map((item) => item.key)))
        setSettings((prev) => {
          const next = { ...prev }
          for (const [section, fields] of Object.entries(settingKeyMap)) {
            next[section] = { ...next[section] }
            for (const [field, apiKey] of Object.entries(fields)) {
              if (valuesByKey[apiKey] !== undefined) {
                next[section][field] = valuesByKey[apiKey]
              }
            }
          }
          return next
        })
      }
    } catch (err) { /* use defaults */ }
    finally { setLoading(false) }
  }

  const updateField = (section, field, value) => {
    setSettings((prev) => ({ ...prev, [section]: { ...prev[section], [field]: value } }))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      for (const [section, fields] of Object.entries(settingKeyMap)) {
        for (const [field, key] of Object.entries(fields)) {
          const payload = { value: String(settings[section][field] ?? ''), group: section, is_public: section !== 'email' }
          if (existingKeys.has(key)) {
            await settingsAPI.update(key, payload)
          } else {
            await settingsAPI.create({ key, ...payload })
            setExistingKeys((prev) => new Set(prev).add(key))
          }
        }
      }
      toast.success('Settings saved')
      reload()
    } catch (err) {
      toast.error(err.response?.data?.detail || err.message || 'Settings save failed')
    } finally {
      setSaving(false)
    }
  }

  const inputClass = "w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500"
  const labelClass = "block text-sm text-gray-300 mb-1.5 font-medium"
  const selectClass = "w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500 appearance-none cursor-pointer"

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-playfair text-white">Site Customization</h1>
          <p className="text-gray-400 text-sm mt-1">Logo, theme, fonts, colors — build your brand</p>
        </div>
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          onClick={handleSave} disabled={saving}
          className="flex items-center gap-2 bg-primary-500 text-dark-900 px-4 py-2 rounded-lg font-medium hover:bg-primary-400 transition-all disabled:opacity-50">
          {saving ? <div className="w-4 h-4 border-2 border-dark-900/30 border-t-dark-900 rounded-full animate-spin" /> : <FiSave size={18} />}
          Save All
        </motion.button>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-dark-700 pb-2">
        {tabs.map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-t-lg text-sm font-medium transition-all ${
              activeTab === tab.id ? 'bg-dark-800 text-primary-500 border border-dark-600 border-b-transparent' : 'text-gray-400 hover:text-gray-200'
            }`}>
            <tab.icon size={16} /> {tab.label}
          </button>
        ))}
      </div>

      <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        className="bg-dark-800/50 backdrop-blur-xl border border-dark-600 rounded-xl p-6">

        {/* ---- GENERAL ---- */}
        {activeTab === 'general' && (
          <div className="space-y-6 max-w-2xl">
            <div>
              <label className={labelClass}>Site Name</label>
              <input type="text" value={settings.general.site_name} onChange={(e) => updateField('general', 'site_name', e.target.value)}
                className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Site Description</label>
              <textarea rows={3} value={settings.general.site_description} onChange={(e) => updateField('general', 'site_description', e.target.value)}
                className={inputClass} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <ImageUploader label="Site Logo" value={settings.general.site_logo}
                onChange={(val) => updateField('general', 'site_logo', val)}
                previewClassName="h-24" />
              <ImageUploader label="Favicon (32x32 recommended)" value={settings.general.site_favicon}
                onChange={(val) => updateField('general', 'site_favicon', val)}
                previewClassName="h-24" />
            </div>
          </div>
        )}

        {/* ---- APPEARANCE ---- */}
        {activeTab === 'appearance' && (
          <div className="space-y-6 max-w-2xl">
            <div>
              <label className={labelClass}>Site Theme</label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: 'dark', icon: FiMoon, label: 'Dark', desc: 'Elegant dark' },
                  { value: 'light', icon: FiSun, label: 'Light', desc: 'Clean light' },
                  { value: 'system', icon: FiMonitor, label: 'System', desc: 'Follow OS' },
                ].map((opt) => (
                  <button key={opt.value} onClick={() => updateField('appearance', 'theme', opt.value)}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                      settings.appearance.theme === opt.value
                        ? 'border-primary-500 bg-primary-500/10 text-primary-400'
                        : 'border-dark-600 bg-dark-700/50 text-gray-400 hover:border-dark-500'
                    }`}>
                    <opt.icon size={24} />
                    <span className="text-sm font-medium">{opt.label}</span>
                    <span className="text-xs opacity-60">{opt.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Primary Color</label>
                <div className="flex items-center gap-3">
                  <input type="color" value={settings.appearance.primary_color} onChange={(e) => updateField('appearance', 'primary_color', e.target.value)}
                    className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border border-dark-500" />
                  <input type="text" value={settings.appearance.primary_color} onChange={(e) => updateField('appearance', 'primary_color', e.target.value)}
                    className={inputClass} />
                </div>
              </div>
              <div>
                <label className={labelClass}>Secondary Color</label>
                <div className="flex items-center gap-3">
                  <input type="color" value={settings.appearance.secondary_color} onChange={(e) => updateField('appearance', 'secondary_color', e.target.value)}
                    className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border border-dark-500" />
                  <input type="text" value={settings.appearance.secondary_color} onChange={(e) => updateField('appearance', 'secondary_color', e.target.value)}
                    className={inputClass} />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Heading Font</label>
                <select value={settings.appearance.font_heading} onChange={(e) => updateField('appearance', 'font_heading', e.target.value)}
                  className={selectClass}>
                  {FONT_OPTIONS.map((f) => (
                    <option key={f.value} value={f.value}>{f.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Body Font</label>
                <select value={settings.appearance.font_body} onChange={(e) => updateField('appearance', 'font_body', e.target.value)}
                  className={selectClass}>
                  {FONT_OPTIONS.map((f) => (
                    <option key={f.value} value={f.value}>{f.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Heading Size</label>
                <select value={settings.appearance.heading_font_size} onChange={(e) => updateField('appearance', 'heading_font_size', e.target.value)}
                  className={selectClass}>
                  {FONT_SIZE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>Body Text Size</label>
                <select value={settings.appearance.body_font_size} onChange={(e) => updateField('appearance', 'body_font_size', e.target.value)}
                  className={selectClass}>
                  {FONT_SIZE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="bg-dark-700/50 border border-dark-600 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2"><FiImage size={14} /> Live Preview</h3>
              <div className={`rounded-lg border ${settings.appearance.theme === 'light' ? 'bg-white border-gray-200' : 'bg-[#0A0A0A] border-dark-600'} p-6 space-y-4`}>
                <p className="font-bold text-3xl" style={{
                  fontFamily: settings.appearance.font_heading,
                  color: settings.appearance.theme === 'light' ? '#111' : '#FAF5EF',
                  fontSize: settings.appearance.heading_font_size === 'sm' ? '1.5rem' : settings.appearance.heading_font_size === 'lg' ? '2.25rem' : settings.appearance.heading_font_size === 'xl' ? '3rem' : '1.875rem',
                }}>Luxury Balloon Experience</p>
                <p style={{
                  fontFamily: settings.appearance.font_body,
                  color: settings.appearance.theme === 'light' ? '#444' : '#8A8075',
                  fontSize: settings.appearance.body_font_size === 'sm' ? '0.8rem' : settings.appearance.body_font_size === 'lg' ? '1.15rem' : settings.appearance.body_font_size === 'xl' ? '1.3rem' : '1rem',
                }}>Experience the magic of Marrakech from the sky with our premium hot air balloon tours.</p>
                <div className="flex gap-3">
                  <button className="px-5 py-2 rounded-lg font-medium text-sm text-white"
                    style={{ backgroundColor: settings.appearance.primary_color }}>Book Now</button>
                  <button className="px-5 py-2 rounded-lg font-medium text-sm border"
                    style={{ borderColor: settings.appearance.primary_color, color: settings.appearance.primary_color }}>Learn More</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ---- CONTACT ---- */}
        {activeTab === 'contact' && (
          <div className="space-y-4 max-w-2xl">
            <div>
              <label className={labelClass}>Phone</label>
              <input type="text" value={settings.contact.phone} onChange={(e) => updateField('contact', 'phone', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Email</label>
              <input type="email" value={settings.contact.email} onChange={(e) => updateField('contact', 'email', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Address</label>
              <textarea rows={3} value={settings.contact.address} onChange={(e) => updateField('contact', 'address', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>WhatsApp Number</label>
              <input type="text" value={settings.contact.whatsapp} onChange={(e) => updateField('contact', 'whatsapp', e.target.value)} className={inputClass} />
            </div>
          </div>
        )}

        {/* ---- SOCIAL ---- */}
        {activeTab === 'social' && (
          <div className="space-y-4 max-w-2xl">
            <div>
              <label className={labelClass}>Instagram URL</label>
              <input type="text" value={settings.social.instagram} onChange={(e) => updateField('social', 'instagram', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Facebook URL</label>
              <input type="text" value={settings.social.facebook} onChange={(e) => updateField('social', 'facebook', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Twitter URL</label>
              <input type="text" value={settings.social.twitter} onChange={(e) => updateField('social', 'twitter', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>YouTube URL</label>
              <input type="text" value={settings.social.youtube} onChange={(e) => updateField('social', 'youtube', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>TripAdvisor URL</label>
              <input type="text" value={settings.social.tripadvisor} onChange={(e) => updateField('social', 'tripadvisor', e.target.value)} className={inputClass} />
            </div>
          </div>
        )}

        {/* ---- SEO ---- */}
        {activeTab === 'seo' && (
          <div className="space-y-4 max-w-2xl">
            <div>
              <label className={labelClass}>Default Meta Title</label>
              <input type="text" value={settings.seo.meta_title} onChange={(e) => updateField('seo', 'meta_title', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Default Meta Description</label>
              <textarea rows={3} value={settings.seo.meta_description} onChange={(e) => updateField('seo', 'meta_description', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Default Meta Keywords</label>
              <input type="text" value={settings.seo.meta_keywords} onChange={(e) => updateField('seo', 'meta_keywords', e.target.value)} className={inputClass} />
            </div>
            <div className="border-t border-dark-600 pt-4 mt-4">
              <label className={labelClass}>Google Site Verification Code</label>
              <input type="text" value={settings.seo.google_site_verification} onChange={(e) => updateField('seo', 'google_site_verification', e.target.value)}
                className={inputClass} placeholder="Paste the content value from google-site-verification meta tag" />
              <p className="text-gray-500 text-xs mt-1">From Google Search Console → Settings → Ownership verification → HTML tag. Paste only the code inside content="...".</p>
            </div>
          </div>
        )}

        {/* ---- EMAIL ---- */}
        {activeTab === 'email' && (
          <div className="space-y-4 max-w-2xl">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 sm:col-span-1">
                <label className={labelClass}>SMTP Host</label>
                <input type="text" value={settings.email.smtp_host} onChange={(e) => updateField('email', 'smtp_host', e.target.value)} className={inputClass} />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className={labelClass}>SMTP Port</label>
                <input type="text" value={settings.email.smtp_port} onChange={(e) => updateField('email', 'smtp_port', e.target.value)} className={inputClass} />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className={labelClass}>SMTP Username</label>
                <input type="text" value={settings.email.smtp_user} onChange={(e) => updateField('email', 'smtp_user', e.target.value)} className={inputClass} />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <label className={labelClass}>SMTP Password</label>
                <input type="password" value={settings.email.smtp_pass} onChange={(e) => updateField('email', 'smtp_pass', e.target.value)} className={inputClass} />
              </div>
            </div>
            <div>
              <label className={labelClass}>From Email</label>
              <input type="email" value={settings.email.from_email} onChange={(e) => updateField('email', 'from_email', e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>From Name</label>
              <input type="text" value={settings.email.from_name} onChange={(e) => updateField('email', 'from_name', e.target.value)} className={inputClass} />
            </div>
          </div>
        )}
      </motion.div>
    </div>
  )
}
