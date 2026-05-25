import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FiSave, FiGlobe, FiPhone, FiShare2, FiSearch, FiMail, FiDroplet, FiType } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { settingsAPI } from '../../services/api'

const tabs = [
  { id: 'general', label: 'General', icon: FiGlobe },
  { id: 'contact', label: 'Contact', icon: FiPhone },
  { id: 'social', label: 'Social', icon: FiShare2 },
  { id: 'seo', label: 'SEO', icon: FiSearch },
  { id: 'email', label: 'Email', icon: FiMail },
  { id: 'appearance', label: 'Appearance', icon: FiDroplet },
]

const defaultSettings = {
  general: { site_name: 'Marrakech Balloon Tourism', site_description: 'Luxury hot air balloon experiences in Marrakech', site_logo: '' },
  contact: { phone: '+212 6 00 00 00 00', email: 'info@marrakechballoon.com', address: 'Marrakech, Morocco', whatsapp: '+212 6 00 00 00 00' },
  social: { instagram: '', facebook: '', twitter: '', youtube: '', tripadvisor: '' },
  seo: { meta_title: 'Marrakech Balloon Tourism - Luxury Hot Air Balloon Rides', meta_description: 'Experience the magic of Marrakech from above with our luxury hot air balloon tours.', meta_keywords: 'marrakech, balloon, hot air balloon, luxury, tourism' },
  email: { smtp_host: '', smtp_port: '587', smtp_user: '', smtp_pass: '', from_email: 'noreply@marrakechballoon.com', from_name: 'Marrakech Balloon' },
  appearance: { primary_color: '#D4A843', secondary_color: '#1A1A1A', font_heading: 'Playfair Display', font_body: 'Montserrat' },
}

const settingKeyMap = {
  general: {
    site_name: 'site_name',
    site_description: 'site_description',
    site_logo: 'site_logo',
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
  },
  email: {
    smtp_host: 'smtp_host',
    smtp_port: 'smtp_port',
    smtp_user: 'smtp_user',
    smtp_pass: 'smtp_pass',
    from_email: 'from_email',
    from_name: 'from_name',
  },
  appearance: {
    primary_color: 'primary_color',
    secondary_color: 'secondary_color',
    font_heading: 'font_heading',
    font_body: 'font_body',
  },
}

export default function AdminSettings() {
  const [activeTab, setActiveTab] = useState('general')
  const [settings, setSettings] = useState(defaultSettings)
  const [existingKeys, setExistingKeys] = useState(new Set())
  const [loading, setLoading] = useState(true)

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
    } catch (err) {
      toast.error(err.response?.data?.detail || err.message || 'Settings save failed')
    }
  }

  const renderField = (section, field, label, type = 'text', placeholder = '') => (
    <div>
      <label className="block text-sm text-gray-300 mb-1.5">{label}</label>
      {type === 'textarea' ? (
        <textarea rows={3} value={settings[section][field]} onChange={(e) => updateField(section, field, e.target.value)}
          placeholder={placeholder}
          className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
      ) : type === 'color' ? (
        <div className="flex items-center gap-3">
          <input type="color" value={settings[section][field]} onChange={(e) => updateField(section, field, e.target.value)}
            className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-0" />
          <input type="text" value={settings[section][field]} onChange={(e) => updateField(section, field, e.target.value)}
            className="flex-1 bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
        </div>
      ) : (
        <input type={type} value={settings[section][field]} onChange={(e) => updateField(section, field, e.target.value)}
          placeholder={placeholder}
          className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 focus:outline-none focus:border-primary-500" />
      )}
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-playfair text-white">Settings</h1>
          <p className="text-gray-400 text-sm mt-1">Manage site configuration</p>
        </div>
        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          onClick={handleSave}
          className="flex items-center gap-2 bg-primary-500 text-dark-900 px-4 py-2 rounded-lg font-medium hover:bg-primary-400 transition-all">
          <FiSave size={18} /> Save All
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
        {activeTab === 'general' && (
          <div className="space-y-4 max-w-2xl">
            {renderField('general', 'site_name', 'Site Name')}
            {renderField('general', 'site_description', 'Site Description', 'textarea')}
            {renderField('general', 'site_logo', 'Logo URL')}
          </div>
        )}
        {activeTab === 'contact' && (
          <div className="space-y-4 max-w-2xl">
            {renderField('contact', 'phone', 'Phone')}
            {renderField('contact', 'email', 'Email', 'email')}
            {renderField('contact', 'address', 'Address', 'textarea')}
            {renderField('contact', 'whatsapp', 'WhatsApp Number')}
          </div>
        )}
        {activeTab === 'social' && (
          <div className="space-y-4 max-w-2xl">
            {renderField('social', 'instagram', 'Instagram URL')}
            {renderField('social', 'facebook', 'Facebook URL')}
            {renderField('social', 'twitter', 'Twitter URL')}
            {renderField('social', 'youtube', 'YouTube URL')}
            {renderField('social', 'tripadvisor', 'TripAdvisor URL')}
          </div>
        )}
        {activeTab === 'seo' && (
          <div className="space-y-4 max-w-2xl">
            {renderField('seo', 'meta_title', 'Default Meta Title')}
            {renderField('seo', 'meta_description', 'Default Meta Description', 'textarea')}
            {renderField('seo', 'meta_keywords', 'Default Meta Keywords')}
          </div>
        )}
        {activeTab === 'email' && (
          <div className="space-y-4 max-w-2xl">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 sm:col-span-1">{renderField('email', 'smtp_host', 'SMTP Host')}</div>
              <div className="col-span-2 sm:col-span-1">{renderField('email', 'smtp_port', 'SMTP Port')}</div>
              <div className="col-span-2 sm:col-span-1">{renderField('email', 'smtp_user', 'SMTP Username')}</div>
              <div className="col-span-2 sm:col-span-1">{renderField('email', 'smtp_pass', 'SMTP Password', 'password')}</div>
            </div>
            {renderField('email', 'from_email', 'From Email', 'email')}
            {renderField('email', 'from_name', 'From Name')}
          </div>
        )}
        {activeTab === 'appearance' && (
          <div className="space-y-4 max-w-2xl">
            {renderField('appearance', 'primary_color', 'Primary Color', 'color')}
            {renderField('appearance', 'secondary_color', 'Secondary Color', 'color')}
            {renderField('appearance', 'font_heading', 'Heading Font')}
            {renderField('appearance', 'font_body', 'Body Font')}
          </div>
        )}
      </motion.div>
    </div>
  )
}
