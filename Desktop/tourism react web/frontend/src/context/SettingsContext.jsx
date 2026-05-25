import { createContext, useContext, useState, useEffect } from 'react'
import { settingsAPI } from '../services/api'

const SettingsContext = createContext(null)

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    try {
      const { data } = await settingsAPI.getPublic()
      setSettings(data)
    } catch (err) {
      console.error('Failed to load settings:', err)
    } finally {
      setLoading(false)
    }
  }

  const updateSetting = async (key, value) => {
    const { data } = await settingsAPI.update(key, { value })
    setSettings((prev) => ({ ...prev, [key]: data.value }))
    return data
  }

  return (
    <SettingsContext.Provider value={{ settings, updateSetting, loading, reload: loadSettings }}>
      {children}
    </SettingsContext.Provider>
  )
}

export const useSettings = () => useContext(SettingsContext)
