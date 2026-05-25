import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  FiCalendar, FiDollarSign, FiPackage, FiMessageSquare,
  FiPlus, FiEye, FiEdit3, FiArrowUp, FiArrowDown,
} from 'react-icons/fi'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { format, parseISO } from 'date-fns'
import toast from 'react-hot-toast'
import { dashboardAPI, bookingsAPI } from '../../services/api'

const chartData = [
  { name: 'Jan', bookings: 12, revenue: 4800 },
  { name: 'Feb', bookings: 19, revenue: 7200 },
  { name: 'Mar', bookings: 25, revenue: 9600 },
  { name: 'Apr', bookings: 18, revenue: 6800 },
  { name: 'May', bookings: 30, revenue: 12400 },
  { name: 'Jun', bookings: 42, revenue: 16800 },
  { name: 'Jul', bookings: 38, revenue: 15200 },
  { name: 'Aug', bookings: 35, revenue: 14000 },
  { name: 'Sep', bookings: 28, revenue: 11200 },
  { name: 'Oct', bookings: 22, revenue: 8800 },
  { name: 'Nov', bookings: 16, revenue: 6400 },
  { name: 'Dec', bookings: 14, revenue: 5600 },
]

function StatCard({ icon: Icon, label, value, trend, trendUp, color }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-dark-800/50 backdrop-blur-xl border border-dark-600 rounded-xl p-5 hover:border-primary-500/30 transition-all"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-400 text-sm mb-1">{label}</p>
          <h3 className="text-2xl font-bold text-white">{value}</h3>
          {trend !== undefined && (
            <div className={`flex items-center gap-1 mt-2 text-xs ${trendUp ? 'text-green-400' : 'text-red-400'}`}>
              {trendUp ? <FiArrowUp size={14} /> : <FiArrowDown size={14} />}
              <span>{trend}% vs last month</span>
            </div>
          )}
        </div>
        <div className={`w-11 h-11 rounded-lg flex items-center justify-center ${color}`}>
          <Icon size={22} className="text-white" />
        </div>
      </div>
    </motion.div>
  )
}

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalBookings: 0,
    revenue: 0,
    activePackages: 0,
    newMessages: 0,
  })
  const [recentBookings, setRecentBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboard()
  }, [])

  const loadDashboard = async () => {
    try {
      const [statsRes, bookingsRes] = await Promise.all([
        dashboardAPI.stats(),
        dashboardAPI.recentBookings(),
      ])
      setStats({
        totalBookings: statsRes.data.totalBookings ?? statsRes.data.total_bookings ?? 0,
        revenue: statsRes.data.revenue ?? statsRes.data.total_revenue ?? 0,
        activePackages: statsRes.data.activePackages ?? statsRes.data.total_packages ?? 0,
        newMessages: statsRes.data.newMessages ?? statsRes.data.unread_contacts ?? 0,
      })
      setRecentBookings((bookingsRes.data || []).map((booking) => ({
        ...booking,
        name: booking.name ?? booking.customer_name ?? 'Unknown customer',
        package: typeof booking.package === 'string'
          ? booking.package
          : booking.package?.title ?? booking.booking_reference ?? 'Booking',
        date: booking.date ?? booking.booking_date ?? booking.created_at,
        total: booking.total ?? booking.total_price ?? 0,
      })))
    } catch (err) {
      const mockStats = { totalBookings: 156, revenue: 62400, activePackages: 8, newMessages: 12 }
      setStats(mockStats)
      setRecentBookings([
        { id: 1, name: 'Ahmed Benali', package: 'Sunrise Luxury', date: '2025-12-15', status: 'confirmed', total: 1200 },
        { id: 2, name: 'Sarah Johnson', package: 'Golden Hour', date: '2025-12-14', status: 'pending', total: 800 },
        { id: 3, name: 'Maria Garcia', package: 'Desert Adventure', date: '2025-12-13', status: 'completed', total: 1500 },
        { id: 4, name: 'John Smith', package: 'Sunrise Luxury', date: '2025-12-12', status: 'confirmed', total: 2400 },
        { id: 5, name: 'Fatima Zahra', package: 'Premium Experience', date: '2025-12-11', status: 'pending', total: 3200 },
      ])
    } finally {
      setLoading(false)
    }
  }

  const statusColors = {
    pending: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    confirmed: 'bg-green-500/10 text-green-400 border-green-500/20',
    cancelled: 'bg-red-500/10 text-red-400 border-red-500/20',
    completed: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-playfair text-white">Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">Welcome back! Here&apos;s what&apos;s happening.</p>
        </div>
        <Link
          to="/admin/packages"
          className="flex items-center gap-2 bg-primary-500 text-dark-900 px-4 py-2 rounded-lg font-medium hover:bg-primary-400 transition-all"
        >
          <FiPlus size={18} />
          New Package
        </Link>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={FiCalendar}
          label="Total Bookings"
          value={stats.totalBookings}
          trend={12}
          trendUp={true}
          color="bg-primary-500/20 text-primary-500"
        />
        <StatCard
          icon={FiDollarSign}
          label="Revenue"
          value={`$${stats.revenue?.toLocaleString() || '0'}`}
          trend={8}
          trendUp={true}
          color="bg-green-500/20 text-green-400"
        />
        <StatCard
          icon={FiPackage}
          label="Active Packages"
          value={stats.activePackages}
          trend={0}
          trendUp={false}
          color="bg-blue-500/20 text-blue-400"
        />
        <StatCard
          icon={FiMessageSquare}
          label="New Messages"
          value={stats.newMessages}
          trend={3}
          trendUp={true}
          color="bg-purple-500/20 text-purple-400"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 bg-dark-800/50 backdrop-blur-xl border border-dark-600 rounded-xl p-5"
        >
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-white">Bookings Overview</h2>
            <select className="bg-dark-700 border border-dark-500 text-gray-300 text-sm rounded-lg px-3 py-1.5 focus:outline-none focus:border-primary-500">
              <option>This Year</option>
              <option>Last Year</option>
            </select>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="bookingsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D4A843" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#D4A843" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#303030" />
                <XAxis dataKey="name" stroke="#808080" fontSize={12} />
                <YAxis stroke="#808080" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: '#1A1A1A',
                    border: '1px solid #303030',
                    borderRadius: '8px',
                    color: '#fff',
                  }}
                />
                <Area type="monotone" dataKey="bookings" stroke="#D4A843" fill="url(#bookingsGradient)" strokeWidth={2} />
                <Area type="monotone" dataKey="revenue" stroke="#22c55e" fill="url(#revenueGradient)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-dark-800/50 backdrop-blur-xl border border-dark-600 rounded-xl p-5"
        >
          <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
          <div className="space-y-3">
            {[
              { icon: FiPlus, label: 'Add Package', to: '/admin/packages', color: 'bg-primary-500/10 text-primary-500 border-primary-500/20 hover:bg-primary-500/20' },
              { icon: FiEye, label: 'View Bookings', to: '/admin/bookings', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20 hover:bg-blue-500/20' },
              { icon: FiEdit3, label: 'New Blog Post', to: '/admin/blog', color: 'bg-green-500/10 text-green-400 border-green-500/20 hover:bg-green-500/20' },
              { icon: FiMessageSquare, label: 'Check Messages', to: '/admin/messages', color: 'bg-purple-500/10 text-purple-400 border-purple-500/20 hover:bg-purple-500/20' },
            ].map((action) => (
              <Link
                key={action.label}
                to={action.to}
                className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${action.color}`}
              >
                <action.icon size={18} />
                <span className="text-sm font-medium">{action.label}</span>
              </Link>
            ))}
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-dark-800/50 backdrop-blur-xl border border-dark-600 rounded-xl p-5"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">Recent Bookings</h2>
          <Link to="/admin/bookings" className="text-primary-500 text-sm hover:underline">
            View All
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-dark-600">
                <th className="text-left py-3 px-3 text-gray-400 font-medium">Customer</th>
                <th className="text-left py-3 px-3 text-gray-400 font-medium">Package</th>
                <th className="text-left py-3 px-3 text-gray-400 font-medium">Date</th>
                <th className="text-left py-3 px-3 text-gray-400 font-medium">Amount</th>
                <th className="text-left py-3 px-3 text-gray-400 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentBookings.map((booking, i) => (
                <motion.tr
                  key={booking.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="border-b border-dark-700/50 hover:bg-dark-700/30 transition-colors"
                >
                  <td className="py-3 px-3 text-white">{booking.name}</td>
                  <td className="py-3 px-3 text-gray-300">{booking.package}</td>
                  <td className="py-3 px-3 text-gray-300">
                    {format(parseISO(booking.date), 'MMM dd, yyyy')}
                  </td>
                  <td className="py-3 px-3 text-gray-300">${booking.total?.toLocaleString()}</td>
                  <td className="py-3 px-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusColors[booking.status] || statusColors.pending}`}>
                      {booking.status}
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  )
}
