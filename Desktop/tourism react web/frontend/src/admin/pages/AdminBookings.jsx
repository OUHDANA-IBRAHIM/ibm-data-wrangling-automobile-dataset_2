import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiSearch, FiFilter, FiDownload, FiEye, FiX, FiCheck,
  FiTrash2, FiCalendar, FiUsers, FiDollarSign,
} from 'react-icons/fi'
import { format, parseISO } from 'date-fns'
import toast from 'react-hot-toast'
import { bookingsAPI } from '../../services/api'

const statusColors = {
  pending: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
  confirmed: 'bg-green-500/10 text-green-400 border-green-500/20',
  cancelled: 'bg-red-500/10 text-red-400 border-red-500/20',
  completed: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
}

export default function AdminBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [packageFilter, setPackageFilter] = useState('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    loadBookings()
  }, [])

  const loadBookings = async () => {
    try {
      const { data } = await bookingsAPI.getAll()
      setBookings((data.items || data || []).map(normalizeBooking))
    } catch (err) {
      setBookings([
        { id: 1, name: 'Ahmed Benali', email: 'ahmed@example.com', phone: '+212 6 00 00 00 01', package: 'Sunrise Luxury', date: '2025-12-15', guests: 2, total: 1200, status: 'confirmed', notes: 'Vegetarian meal preference', createdAt: '2025-11-20' },
        { id: 2, name: 'Sarah Johnson', email: 'sarah@example.com', phone: '+1 555 123 4567', package: 'Golden Hour', date: '2025-12-14', guests: 4, total: 800, status: 'pending', notes: '', createdAt: '2025-11-19' },
        { id: 3, name: 'Maria Garcia', email: 'maria@example.com', phone: '+34 612 345 678', package: 'Desert Adventure', date: '2025-12-13', guests: 3, total: 1500, status: 'completed', notes: 'Anniversary celebration', createdAt: '2025-11-18' },
        { id: 4, name: 'John Smith', email: 'john@example.com', phone: '+44 7700 900123', package: 'Sunrise Luxury', date: '2025-12-12', guests: 6, total: 2400, status: 'confirmed', notes: '', createdAt: '2025-11-17' },
        { id: 5, name: 'Fatima Zahra', email: 'fatima@example.com', phone: '+212 6 11 22 33 44', package: 'Premium Experience', date: '2025-12-11', guests: 2, total: 3200, status: 'pending', notes: 'Honeymoon package', createdAt: '2025-11-16' },
      ])
    } finally {
      setLoading(false)
    }
  }

  const normalizeBooking = (booking) => ({
    ...booking,
    name: booking.name ?? booking.customer_name ?? 'Unknown customer',
    email: booking.email ?? booking.customer_email ?? '',
    phone: booking.phone ?? booking.customer_phone ?? '',
    package: typeof booking.package === 'string'
      ? booking.package
      : booking.package?.title ?? booking.booking_reference ?? 'Booking',
    date: booking.date ?? booking.booking_date ?? booking.created_at,
    guests: booking.guests ?? booking.num_participants ?? 1,
    total: booking.total ?? booking.total_price ?? 0,
    createdAt: booking.createdAt ?? booking.created_at ?? booking.booking_date,
  })

  const updateStatus = async (id, status) => {
    try {
      await bookingsAPI.update(id, { status })
    } catch (err) { /* fallback */ }
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)))
    toast.success(`Booking ${status}`)
  }

  const handleDelete = async (id) => {
    try {
      await bookingsAPI.delete(id)
      toast.success('Booking deleted')
    } catch (err) { /* fallback */ }
    setBookings((prev) => prev.filter((b) => b.id !== id))
    setSelected(null)
  }

  const exportCSV = () => {
    const headers = ['Name', 'Email', 'Phone', 'Package', 'Date', 'Guests', 'Total', 'Status']
    const rows = filtered.map((b) => [b.name, b.email, b.phone, b.package, b.date, b.guests, b.total, b.status])
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'bookings.csv'
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Bookings exported')
  }

  const filtered = bookings.filter((b) => {
    const matchesSearch = b.name?.toLowerCase().includes(search.toLowerCase()) || b.email?.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'all' || b.status === statusFilter
    const matchesPackage = packageFilter === 'all' || b.package === packageFilter
    const matchesDateFrom = !dateFrom || b.date >= dateFrom
    const matchesDateTo = !dateTo || b.date <= dateTo
    return matchesSearch && matchesStatus && matchesPackage && matchesDateFrom && matchesDateTo
  })

  const packages = [...new Set(bookings.map((b) => b.package))]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-playfair text-white">Bookings</h1>
          <p className="text-gray-400 text-sm mt-1">Manage customer bookings</p>
        </div>
        <button onClick={exportCSV} className="flex items-center gap-2 bg-dark-800 border border-dark-600 text-gray-300 px-4 py-2 rounded-lg hover:border-primary-500/30 transition-all">
          <FiDownload size={18} />
          Export CSV
        </button>
      </div>

      <div className="bg-dark-800/50 backdrop-blur-xl border border-dark-600 rounded-xl p-4">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email..."
              className="w-full bg-dark-700 border border-dark-500 text-white rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-primary-500" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-dark-700 border border-dark-500 text-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary-500">
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
            <option value="completed">Completed</option>
          </select>
          <select value={packageFilter} onChange={(e) => setPackageFilter(e.target.value)}
            className="bg-dark-700 border border-dark-500 text-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary-500">
            <option value="all">All Packages</option>
            {packages.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
            className="bg-dark-700 border border-dark-500 text-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary-500 [color-scheme:dark]" />
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
            className="bg-dark-700 border border-dark-500 text-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-primary-500 [color-scheme:dark]" />
        </div>
      </div>

      <div className="bg-dark-800/50 backdrop-blur-xl border border-dark-600 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-dark-600 bg-dark-700/50">
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Customer</th>
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Package</th>
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Date</th>
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Guests</th>
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Total</th>
                <th className="text-left py-3 px-4 text-gray-400 font-medium">Status</th>
                <th className="text-right py-3 px-4 text-gray-400 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b, i) => (
                <motion.tr key={b.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                  className="border-b border-dark-700/50 hover:bg-dark-700/30 transition-colors">
                  <td className="py-3 px-4">
                    <p className="text-white font-medium">{b.name}</p>
                    <p className="text-gray-500 text-xs">{b.email}</p>
                  </td>
                  <td className="py-3 px-4 text-gray-300">{b.package}</td>
                  <td className="py-3 px-4 text-gray-300">{format(parseISO(b.date), 'MMM dd, yyyy')}</td>
                  <td className="py-3 px-4 text-gray-300">{b.guests}</td>
                  <td className="py-3 px-4 text-white font-medium">${b.total?.toLocaleString()}</td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusColors[b.status] || statusColors.pending}`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => setSelected(b)} className="p-2 text-gray-400 hover:text-primary-500 hover:bg-dark-700 rounded-lg transition-all" title="View details">
                        <FiEye size={16} />
                      </button>
                      {b.status === 'pending' && (
                        <>
                          <button onClick={() => updateStatus(b.id, 'confirmed')} className="p-2 text-gray-400 hover:text-green-400 hover:bg-dark-700 rounded-lg transition-all" title="Confirm">
                            <FiCheck size={16} />
                          </button>
                          <button onClick={() => updateStatus(b.id, 'cancelled')} className="p-2 text-gray-400 hover:text-red-400 hover:bg-dark-700 rounded-lg transition-all" title="Cancel">
                            <FiX size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="py-12 text-center text-gray-500">No bookings found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
            onClick={() => setSelected(null)}>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-dark-800 border border-dark-600 rounded-2xl w-full max-w-lg">
              <div className="flex items-center justify-between p-5 border-b border-dark-600">
                <h2 className="text-xl font-semibold text-white">Booking Details</h2>
                <button onClick={() => setSelected(null)} className="p-2 text-gray-400 hover:text-white hover:bg-dark-700 rounded-lg">
                  <FiX size={20} />
                </button>
              </div>
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 flex items-center gap-3 pb-3 border-b border-dark-700">
                    <div className="w-12 h-12 bg-primary-500/10 rounded-full flex items-center justify-center">
                      <FiUsers size={22} className="text-primary-500" />
                    </div>
                    <div>
                      <p className="text-white font-semibold text-lg">{selected.name}</p>
                      <p className="text-gray-400 text-sm">{selected.email} | {selected.phone}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Package</p>
                    <p className="text-white">{selected.package}</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Status</p>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusColors[selected.status]}`}>
                      {selected.status}
                    </span>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Date</p>
                    <div className="flex items-center gap-1.5 text-white">
                      <FiCalendar size={14} className="text-gray-500" />
                      {format(parseISO(selected.date), 'MMM dd, yyyy')}
                    </div>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Guests</p>
                    <p className="text-white">{selected.guests} people</p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Total</p>
                    <div className="flex items-center gap-1.5 text-white font-semibold">
                      <FiDollarSign size={14} className="text-green-400" />
                      ${selected.total?.toLocaleString()}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Booked On</p>
                    <p className="text-gray-300">{format(parseISO(selected.createdAt || selected.date), 'MMM dd, yyyy')}</p>
                  </div>
                  {selected.notes && (
                    <div className="col-span-2">
                      <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Notes</p>
                      <p className="text-gray-300 bg-dark-700 rounded-lg p-3">{selected.notes}</p>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex justify-between gap-3 p-5 border-t border-dark-600">
                <div>
                  {selected.status !== 'cancelled' && (
                    <button onClick={() => { updateStatus(selected.id, 'cancelled'); setSelected(null) }}
                      className="px-4 py-2 text-red-400 border border-red-500/20 rounded-lg hover:bg-red-500/10 transition-all">Cancel Booking</button>
                  )}
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setSelected(null)} className="px-4 py-2 text-gray-300 hover:bg-dark-700 rounded-lg transition-all">Close</button>
                  {selected.status === 'pending' && (
                    <button onClick={() => { updateStatus(selected.id, 'confirmed'); setSelected(null) }}
                      className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all">Confirm</button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
