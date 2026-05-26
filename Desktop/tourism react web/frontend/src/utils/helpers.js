export const formatPrice = (price, currency = 'MAD') => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: currency === 'MAD' ? 'MAD' : 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}

export const formatDate = (date, locale = 'en') => {
  return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-MA' : locale === 'fr' ? 'fr-FR' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date))
}

export const truncateText = (text, maxLength = 100) => {
  if (text?.length <= maxLength) return text
  return text?.slice(0, maxLength) + '...'
}

export const generateSlug = (text) => {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}

export const validateEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export const validatePhone = (phone) => {
  return /^[\d\s\-\+\(\)]{8,20}$/.test(phone)
}

export const getImageUrl = (path) => {
  if (!path) return 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80'
  if (path.startsWith('http')) return path
  if (path.startsWith('/')) return path
  if (path.startsWith('uploads/')) return `/${path}`
  return `${import.meta.env.VITE_API_URL || '/api'}/uploads/${path}`
}

export const classNames = (...classes) => {
  return classes.filter(Boolean).join(' ')
}

export const debounce = (func, wait) => {
  let timeout
  return (...args) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

export const whatsappLink = (phone, message) => {
  const text = encodeURIComponent(message)
  return `https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=${text}`
}

export const getStatusColor = (status) => {
  const colors = {
    pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    confirmed: 'bg-green-500/20 text-green-400 border-green-500/30',
    cancelled: 'bg-red-500/20 text-red-400 border-red-500/30',
    completed: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  }
  return colors[status] || colors.pending
}
