import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import DynamicPage from './DynamicPage'
import NotFound from './NotFound'

function PageRouter() {
  const location = useLocation()
  const path = location.pathname.replace(/^\//, '')
  const [isCustom, setIsCustom] = useState(null)

  useEffect(() => {
    const check = async () => {
      const knownRoutes = ['about','packages','gallery','blog','contact','booking']
      const baseSlug = path.split('/')[0]
      if (knownRoutes.includes(baseSlug)) {
        setIsCustom(false)
        return
      }
      try {
        const { default: api } = await import('../services/api')
        const { data } = await api.get(`/pages/${path}`)
        setIsCustom(!!data)
      } catch {
        setIsCustom(false)
      }
    }
    check()
  }, [path])

  if (isCustom === null) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-gold-500/30 border-t-gold-500 rounded-full animate-spin" />
      </div>
    )
  }

  return isCustom ? <DynamicPage /> : <NotFound />
}

export default PageRouter