import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { format } from 'date-fns'
import toast from 'react-hot-toast'
import {
  FaArrowLeft, FaCalendarAlt, FaUser, FaClock, FaFolder,
  FaFacebook, FaTwitter, FaLinkedin, FaWhatsapp,
  FaLink, FaComment, FaHeart, FaEye, FaShareAlt,
  FaQuoteRight, FaReply,
} from 'react-icons/fa'
import { blogAPI } from '../services/api'
import { useScrollAnimation, fadeInUp } from '../hooks/useScrollAnimation'
import { getImageUrl } from '../utils/helpers'

function BlogPost() {
  const { slug } = useParams()
  const { t } = useTranslation()
  const [post, setPost] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [commentForm, setCommentForm] = useState({ name: '', email: '', comment: '' })
  const [comments, setComments] = useState([])
  const [liked, setLiked] = useState(false)
  const [copied, setCopied] = useState(false)
  const heroRef = useScrollAnimation()

  useEffect(() => {
    const loadPost = async () => {
      try {
        const { data } = await blogAPI.getBySlug(slug)
        setPost(data)
        if (data.comments?.length) setComments(data.comments)
        const { data: allPosts } = await blogAPI.getAll({ limit: 4 })
        const posts = allPosts.items || allPosts || []
        setRelated(posts.filter(p => p.slug !== slug).slice(0, 3))
      } catch {
        setPost(null)
        toast.error(t('blog.notFound'))
      } finally {
        setLoading(false)
      }
    }
    loadPost()
  }, [slug])

  const handleShare = (platform) => {
    const url = window.location.href
    const text = post?.title || ''
    const urls = {
      facebook: `https://facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
      linkedin: `https://linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      whatsapp: `https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`,
    }
    if (platform === 'copy') {
      navigator.clipboard.writeText(url)
      setCopied(true)
      toast.success(t('blog.link_copied'))
      setTimeout(() => setCopied(false), 2000)
      return
    }
    window.open(urls[platform], '_blank', 'width=600,height=400')
  }

  const handleCommentSubmit = async (e) => {
    e.preventDefault()
    if (!commentForm.name || !commentForm.comment) return
    try {
      await blogAPI.createComment(post.id, { author_name: commentForm.name, author_email: commentForm.email || 'guest@example.com', content: commentForm.comment })
      setCommentForm({ name: '', email: '', comment: '' })
      toast.success(t('blog.comment_posted'))
    } catch {
      toast.error(t('blog.comment_failed'))
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gold-500/30 border-t-gold-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-400">{t('common.loading')}</p>
        </div>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-3xl font-playfair font-bold text-white mb-4">{t('blog.not_found_title')}</h2>
          <p className="text-gray-400 mb-8">{t('blog.not_found_message')}</p>
          <Link to="/blog" className="btn-primary">{t('blog.back_to_blog')}</Link>
        </div>
      </div>
    )
  }

  return (
    <>
      <Helmet>
        <title>{post.title} | Marrakech Montgolfière Blog</title>
        <meta name="description" content={post.excerpt} />
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={post.excerpt} />
<meta property="og:image" content={getImageUrl(post.cover_image || post.image)} />
<meta property="article:published_time" content={post.published_at || post.publishedAt} />
<meta property="article:author" content={post.author || ''} />
        {post.tags?.map((tag) => (
          <meta key={tag} property="article:tag" content={tag} />
        ))}
      </Helmet>

      {/* Back Link */}
      <div className="bg-dark-950 pt-8 px-4">
        <div className="max-w-4xl mx-auto">
          <Link to="/blog" className="inline-flex items-center gap-2 text-gray-400 hover:text-gold-400 transition-colors text-sm">
            <FaArrowLeft className="w-3 h-3" />
            {t('blog.back_to_blog')}
          </Link>
        </div>
      </div>

      {/* Featured Image Hero */}
      <section className="relative min-h-[50vh] md:min-h-[60vh] flex items-end justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${getImageUrl(post.cover_image || post.image)})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-dark-950/60 to-transparent" />
        <motion.div
          ref={heroRef.ref}
          variants={fadeInUp}
          initial="hidden"
          animate={heroRef.controls}
          className="relative z-10 max-w-4xl mx-auto px-4 pb-12 md:pb-16 w-full"
        >
          <div className="flex items-center gap-3 mb-4">
            <span className="text-xs uppercase tracking-wider bg-gold-500/20 text-gold-400 border border-gold-500/30 px-3 py-1.5 rounded-full font-medium">
              {post.category_name || post.category?.name || post.category}
            </span>
            <span className="text-xs text-gray-500 flex items-center gap-1.5">
              <FaClock className="w-3 h-3" /> {post.read_time || post.readTime || t('blog.read_time_short')}
            </span>
          </div>
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-playfair font-bold text-white mb-4 text-shadow-lg">
            {post.title}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
            <span className="flex items-center gap-2">
              <FaUser className="w-3.5 h-3.5 text-gold-400" />
              {post.author}
            </span>
            <span className="flex items-center gap-2">
              <FaCalendarAlt className="w-3.5 h-3.5 text-gold-400" />
              {format(new Date(post.published_at || post.publishedAt), 'MMMM dd, yyyy')}
            </span>
            <span className="flex items-center gap-2">
              <FaEye className="w-3.5 h-3.5 text-gold-400" />
              {post.view_count || post.views} views
            </span>
            <span className="flex items-center gap-2">
              <FaComment className="w-3.5 h-3.5 text-gold-400" />
              {comments.length} comments
            </span>
          </div>
        </motion.div>
      </section>

      {/* Content */}
      <section className="py-12 md:py-20 px-4 bg-dark-950">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_60px] gap-8">
            {/* Share Buttons (Sticky Side) */}
            <div className="order-2 lg:order-1">
              {/* Author Bio */}
              {post.author && (
              <div className="flex items-center gap-4 p-6 luxury-card mb-10">
                <div className="w-14 h-14 rounded-full overflow-hidden flex-shrink-0 bg-gradient-to-br from-gold-500/20 to-terracotta-500/20 flex items-center justify-center text-gold-400 font-semibold">
                  {(post.author_avatar ? (
                    <img src={getImageUrl(post.author_avatar)} alt={typeof post.author === 'string' ? post.author : ''} className="w-full h-full object-cover" />
                  ) : (
                    <span>{(typeof post.author === 'string' ? post.author.charAt(0) : 'A')}</span>
                  ))}
                </div>
                <div>
                  <h4 className="text-white font-semibold">{post.author}</h4>
                  {post.author_bio && <p className="text-gray-400 text-sm">{post.author_bio}</p>}
                </div>
              </div>
              )}

              {/* Article Body */}
              <article
                className="prose prose-invert prose-gold max-w-none prose-headings:font-playfair prose-headings:text-white prose-headings:font-bold prose-p:text-gray-300 prose-p:leading-relaxed prose-a:text-gold-400 prose-blockquote:border-gold-500 prose-blockquote:text-gray-300 prose-blockquote:bg-gold-500/5 prose-blockquote:py-2 prose-blockquote:px-6 prose-blockquote:rounded-r-xl prose-strong:text-white prose-li:text-gray-300 prose-img:rounded-xl"
                dangerouslySetInnerHTML={{ __html: post.content }}
              />

              {/* Tags */}
              <div className="flex flex-wrap items-center gap-2 mt-10 pt-8 border-t border-white/5">
                <span className="text-sm text-gray-500 mr-2">Tags:</span>
                {post.tags?.map((tag) => (
                  <Link
                    key={tag}
                    to={`/blog?tag=${tag}`}
                    className="text-xs px-3 py-1.5 rounded-full bg-white/5 text-gray-400 hover:bg-gold-500/10 hover:text-gold-400 transition-all"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>

              {/* Comments Section */}
              <section className="mt-16">
                <h2 className="text-2xl font-playfair font-bold text-white mb-8 flex items-center gap-3">
                  <FaComment className="w-5 h-5 text-gold-400" />
                  Comments ({comments.length})
                </h2>

                {/* Comment Form */}
                <form onSubmit={handleCommentSubmit} className="luxury-card p-6 mb-8">
                  <h3 className="text-lg font-semibold text-white mb-4">{t('blog.leave_comment')}</h3>
                  <div className="grid sm:grid-cols-2 gap-4 mb-4">
                    <input
                      type="text"
                      placeholder={t('blog.placeholder_name')}
                      value={commentForm.name}
                      onChange={(e) => setCommentForm({ ...commentForm, name: e.target.value })}
                      className="input-field"
                      required
                    />
                    <input
                      type="email"
                      placeholder={t('blog.placeholder_email')}
                      value={commentForm.email}
                      onChange={(e) => setCommentForm({ ...commentForm, email: e.target.value })}
                      className="input-field"
                    />
                  </div>
                  <textarea
                    placeholder={t('blog.placeholder_comment')}
                    value={commentForm.comment}
                    onChange={(e) => setCommentForm({ ...commentForm, comment: e.target.value })}
                    className="input-field mb-4"
                    rows={4}
                    required
                  />
                  <button type="submit" className="btn-primary inline-flex items-center gap-2">
                    <FaComment className="w-4 h-4" />
                    {t('blog.post_comment')}
                  </button>
                </form>

                {/* Comments List */}
                <div className="space-y-4">
                  {comments.map((comment) => (
                    <motion.div
                      key={comment.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="luxury-card p-5"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full gold-gradient flex items-center justify-center text-dark-950 font-bold text-sm flex-shrink-0">
                          {(comment.author_name || comment.name || 'A').charAt(0)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="text-white font-semibold text-sm">{comment.author_name || comment.name}</h4>
                            <span className="text-xs text-gray-500">
                              {format(new Date(comment.created_at || comment.date), 'MMM dd, yyyy')}
                            </span>
                          </div>
                          <p className="text-gray-400 text-sm leading-relaxed">{comment.content || comment.text}</p>
                          <div className="flex items-center gap-4 mt-3">
                            <button className="text-xs text-gray-500 hover:text-gold-400 transition-colors flex items-center gap-1">
                              <FaHeart className="w-3 h-3" /> {comment.likes}
                            </button>
                            <button className="text-xs text-gray-500 hover:text-gold-400 transition-colors flex items-center gap-1">
                              <FaReply className="w-3 h-3" /> {t('blog.reply')}
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>
            </div>

            {/* Sticky Share Bar */}
            <div className="order-1 lg:order-2">
              <div className="lg:sticky lg:top-32 flex lg:flex-col items-center gap-3">
                <span className="text-xs text-gray-500 uppercase tracking-wider hidden lg:block">{t('blog.share')}</span>
                {[
                  { icon: FaFacebook, action: 'facebook', color: 'hover:text-blue-500' },
                  { icon: FaTwitter, action: 'twitter', color: 'hover:text-sky-400' },
                  { icon: FaLinkedin, action: 'linkedin', color: 'hover:text-blue-600' },
                  { icon: FaWhatsapp, action: 'whatsapp', color: 'hover:text-green-400' },
                  { icon: FaLink, action: 'copy', color: 'hover:text-gold-400' },
                ].map(({ icon: Icon, action, color }) => (
                  <button
                    key={action}
                    onClick={() => handleShare(action)}
                    className={`w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 ${color} transition-all hover:bg-white/10 active:scale-90`}
                    title={`Share on ${action}`}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                ))}
                <button
                  onClick={() => setLiked(!liked)}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all active:scale-90 ${
                    liked ? 'bg-red-500/20 text-red-400' : 'bg-white/5 text-gray-400 hover:bg-white/10'
                  }`}
                >
                  <FaHeart className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Related Posts */}
          {related.length > 0 && (
            <section className="mt-20 pt-16 border-t border-white/5">
              <motion.div variants={fadeInUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                <h2 className="text-2xl md:text-3xl font-playfair font-bold text-white mb-8 text-center">
                  Related Articles
                </h2>
                <div className="grid md:grid-cols-3 gap-6">
                  {related.slice(0, 3).map((rp) => (
                    <Link
                      key={rp.id}
                      to={`/blog/${rp.slug}`}
                      className="luxury-card overflow-hidden group"
                    >
                      <div className="aspect-[16/10] overflow-hidden">
                        <img
                          src={getImageUrl(rp.cover_image || rp.image)}
                          alt={rp.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          loading="lazy"
                        />
                      </div>
                      <div className="p-4">
                        <span className="text-xs text-gold-400 uppercase tracking-wider">{rp.category_name || rp.category?.name || rp.category}</span>
                        <h3 className="text-white font-semibold mt-1 group-hover:text-gold-400 transition-colors line-clamp-2">
                          {rp.title}
                        </h3>
                        <span className="text-xs text-gray-500 mt-2 block">
                          {format(new Date(rp.published_at || rp.publishedAt), 'MMM dd, yyyy')}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </motion.div>
            </section>
          )}
        </div>
      </section>
    </>
  )
}

export default BlogPost
