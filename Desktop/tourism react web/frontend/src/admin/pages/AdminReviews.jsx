import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiStar, FiCheck, FiX, FiTrash2, FiSearch, FiThumbsUp,
  FiMessageSquare, FiSend, FiUser,
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import { reviewsAPI } from '../../services/api'

export default function AdminReviews() {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [expandedReply, setExpandedReply] = useState(null)
  const [replyText, setReplyText] = useState('')

  useEffect(() => { loadReviews() }, [])

  const loadReviews = async () => {
    try {
      const { data } = await reviewsAPI.getAll()
      setReviews((data.data || data.items || data || []).map(normalizeReview))
    } catch (err) {
      setReviews([
        { id: 1, name: 'Sarah Johnson', rating: 5, text: 'Absolutely incredible experience! The views of Marrakech at sunrise were breathtaking.', source: 'Google', approved: true, featured: true, createdAt: '2025-12-10', reply: null },
        { id: 2, name: 'Michael Chen', rating: 4, text: 'Great experience. Professional crew and stunning views. Would definitely recommend.', source: 'TripAdvisor', approved: true, featured: false, createdAt: '2025-12-08', reply: 'Thank you Michael! We are glad you enjoyed it.' },
        { id: 3, name: 'Emma Wilson', rating: 5, text: 'The best thing we did in Marrakech! Our pilot was amazing and the champagne toast was perfect.', source: 'Facebook', approved: false, featured: false, createdAt: '2025-12-05', reply: null },
        { id: 4, name: 'Carlos Mendez', rating: 3, text: 'Good experience but slightly shorter than expected. Still enjoyable overall.', source: 'Google', approved: true, featured: false, createdAt: '2025-12-03', reply: null },
      ])
    } finally { setLoading(false) }
  }

  const normalizeReview = (review) => ({
    ...review,
    name: review.name ?? review.user?.full_name ?? review.user?.email ?? 'Guest',
    text: review.text ?? review.content ?? '',
    source: review.source ?? 'Website',
    approved: review.approved ?? review.is_approved ?? false,
    featured: review.featured ?? review.is_featured ?? false,
    createdAt: review.createdAt ?? review.created_at,
  })

  const updateReview = async (id, data) => {
    try { await reviewsAPI.update(id, data) } catch (err) { /* fallback */ }
    setReviews((prev) => prev.map((r) => (r.id === id ? normalizeReview({ ...r, ...data }) : r)))
  }

  const toggleApprove = (review) => {
    updateReview(review.id, { is_approved: !review.approved, approved: !review.approved })
    toast.success(!review.approved ? 'Review approved' : 'Review rejected')
  }

  const toggleFeatured = (review) => {
    updateReview(review.id, { is_featured: !review.featured, featured: !review.featured })
    toast.success(!review.featured ? 'Review featured' : 'Review unfeatured')
  }

  const handleDelete = async (id) => {
    try { await reviewsAPI.delete(id) } catch (err) { /* fallback */ }
    setReviews((prev) => prev.filter((r) => r.id !== id))
    toast.success('Review deleted')
  }

  const handleReply = async (reviewId) => {
    if (!replyText.trim()) { toast.error('Please enter a reply'); return }
    updateReview(reviewId, { reply: replyText })
    toast.success('Reply posted')
    setReplyText('')
    setExpandedReply(null)
  }

  const filtered = reviews.filter((r) => {
    const matchesSearch = r.name?.toLowerCase().includes(search.toLowerCase()) || r.text?.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'all' ||
      (statusFilter === 'approved' && r.approved) ||
      (statusFilter === 'pending' && !r.approved) ||
      (statusFilter === 'featured' && r.featured)
    return matchesSearch && matchesStatus
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-playfair text-white">Reviews</h1>
          <p className="text-gray-400 text-sm mt-1">Manage customer reviews</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search reviews..."
            className="w-full bg-dark-800 border border-dark-600 text-white rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-primary-500" />
        </div>
        {['all', 'pending', 'approved', 'featured'].map((f) => (
          <button key={f} onClick={() => setStatusFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
              statusFilter === f ? 'bg-primary-500 text-dark-900' : 'bg-dark-800 text-gray-400 border border-dark-600 hover:border-primary-500/30'
            }`}>{f}</button>
        ))}
      </div>

      <div className="space-y-4">
        {filtered.map((review, i) => (
          <motion.div key={review.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
            className="bg-dark-800/50 backdrop-blur-xl border border-dark-600 rounded-xl p-5 hover:border-primary-500/30 transition-all">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4 flex-1">
                <div className="w-12 h-12 rounded-full bg-dark-700 flex items-center justify-center flex-shrink-0">
                  <FiUser size={22} className="text-gray-500" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="text-white font-semibold">{review.name}</h3>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <FiStar key={s} size={14} className={s <= review.rating ? 'text-primary-500 fill-primary-500' : 'text-gray-600'} />
                      ))}
                    </div>
                    <span className="text-xs text-gray-500 bg-dark-700 px-2 py-0.5 rounded-full">{review.source}</span>
                  </div>
                  <p className="text-gray-300 text-sm leading-relaxed mb-2">&ldquo;{review.text}&rdquo;</p>
                  {review.reply && (
                    <div className="bg-dark-700/50 rounded-lg p-3 mt-2 border-l-2 border-primary-500">
                      <p className="text-xs text-gray-500 mb-1">Your reply:</p>
                      <p className="text-gray-300 text-sm">{review.reply}</p>
                    </div>
                  )}
                  {expandedReply === review.id && (
                    <div className="mt-3">
                      <textarea rows={3} value={replyText} onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Write your reply..."
                        className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary-500" />
                      <div className="flex justify-end gap-2 mt-2">
                        <button onClick={() => { setExpandedReply(null); setReplyText('') }}
                          className="px-3 py-1.5 text-sm text-gray-300 hover:bg-dark-700 rounded-lg">Cancel</button>
                        <button onClick={() => handleReply(review.id)}
                          className="flex items-center gap-1.5 px-3 py-1.5 text-sm bg-primary-500 text-dark-900 rounded-lg font-medium hover:bg-primary-400">
                          <FiSend size={14} /> Reply
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 ml-4">
                <button onClick={() => toggleApprove(review)}
                  className={`p-2 rounded-lg transition-all ${
                    review.approved ? 'text-green-400 bg-green-500/10' : 'text-gray-400 hover:text-green-400 hover:bg-dark-700'
                  }`} title={review.approved ? 'Approved' : 'Approve'}>
                  <FiCheck size={16} />
                </button>
                <button onClick={() => toggleFeatured(review)}
                  className={`p-2 rounded-lg transition-all ${
                    review.featured ? 'text-primary-500 bg-primary-500/10' : 'text-gray-400 hover:text-primary-500 hover:bg-dark-700'
                  }`} title={review.featured ? 'Featured' : 'Feature'}>
                  <FiThumbsUp size={16} />
                </button>
                {!review.reply && review.approved && (
                  <button onClick={() => setExpandedReply(expandedReply === review.id ? null : review.id)}
                    className={`p-2 rounded-lg transition-all ${
                      expandedReply === review.id ? 'text-primary-500 bg-primary-500/10' : 'text-gray-400 hover:text-primary-500 hover:bg-dark-700'
                    }`} title="Reply">
                    <FiMessageSquare size={16} />
                  </button>
                )}
                <button onClick={() => handleDelete(review.id)}
                  className="p-2 text-gray-400 hover:text-red-400 hover:bg-dark-700 rounded-lg transition-all" title="Delete">
                  <FiTrash2 size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
        {filtered.length === 0 && (
          <div className="py-16 text-center text-gray-500">No reviews found</div>
        )}
      </div>
    </div>
  )
}
