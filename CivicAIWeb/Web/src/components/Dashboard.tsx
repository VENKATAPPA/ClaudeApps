import { motion } from 'framer-motion'
import { TrendingUp } from 'lucide-react'

const Dashboard = () => {
  const metrics = [
    { label: 'Roads Monitored', value: '2,450+', icon: '🛣️', change: '+12%' },
    { label: 'Potholes Detected', value: '18.5K', icon: '🕳️', change: '+8%' },
    { label: 'Green Coverage', value: '45%', icon: '🌳', change: '+23%' },
    { label: 'Resolution Rate', value: '89%', icon: '✅', change: '+5%' },
  ]

  return (
    <section id="dashboard" className="relative py-20 overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-green-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 to-green-500 bg-clip-text text-transparent">
              Real-Time Intelligence Dashboard
            </span>
          </h2>
          <p className="text-gray-400 text-lg">
            Live municipal insights at your fingertips
          </p>
        </motion.div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {metrics.map((metric, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="group relative"
              whileHover={{ y: -5 }}
            >
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-cyan-500/10 to-green-500/10 opacity-0 group-hover:opacity-100 transition-opacity blur" />
              <div className="relative p-6 rounded-2xl glass border border-green-500/20 group-hover:border-green-500/50 transition-all">
                <div className="flex items-start justify-between mb-4">
                  <span className="text-4xl">{metric.icon}</span>
                  <motion.span
                    className="text-xs px-2 py-1 rounded-full bg-green-500/20 text-green-400 font-semibold"
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    {metric.change}
                  </motion.span>
                </div>
                <p className="text-gray-400 text-sm mb-2">{metric.label}</p>
                <motion.p
                  className="text-3xl font-bold text-white"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  {metric.value}
                </motion.p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Analytics Visualization */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-8"
        >
          {/* Chart 1 */}
          <div className="p-8 rounded-2xl glass border border-green-500/20 overflow-hidden">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Road Condition Trends</h3>
              <TrendingUp className="text-green-500" size={24} />
            </div>
            <div className="flex items-end gap-2 h-40 justify-around">
              {[60, 45, 75, 55, 85, 70, 90].map((height, i) => (
                <motion.div
                  key={i}
                  className="flex-1 bg-gradient-to-t from-cyan-500 to-green-500 rounded-lg opacity-80 hover:opacity-100 transition-opacity cursor-pointer relative group"
                  style={{ height: `${height}%` }}
                  whileHover={{ scale: 1.1 }}
                >
                  <motion.div
                    className="absolute -top-8 left-1/2 -translate-x-1/2 text-xs bg-gray-900 px-2 py-1 rounded whitespace-nowrap opacity-0 group-hover:opacity-100"
                    initial={{ opacity: 0, y: 5 }}
                    whileHover={{ opacity: 1, y: 0 }}
                  >
                    {height}%
                  </motion.div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Chart 2 */}
          <div className="p-8 rounded-2xl glass border border-green-500/20 overflow-hidden">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-white">Environmental Impact</h3>
              <div className="text-green-500" />
            </div>
            <div className="flex items-center justify-center h-40">
              <div className="relative w-32 h-32">
                <svg className="w-full h-full" viewBox="0 0 100 100">
                  <motion.circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="url(#gradient)"
                    strokeWidth="8"
                    strokeDasharray="251.2 251.2"
                    initial={{ strokeDashoffset: 251.2 }}
                    whileInView={{ strokeDashoffset: 75.36 }}
                    transition={{ duration: 1.5 }}
                  />
                  <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#06b6d4" />
                      <stop offset="100%" stopColor="#22c55e" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-2xl font-bold text-white">70%</span>
                </div>
              </div>
            </div>
            <p className="text-center text-gray-400 text-sm mt-4">Target Improvement</p>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default Dashboard
