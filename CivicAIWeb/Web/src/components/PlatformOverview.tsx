import { motion } from 'framer-motion'
import { Trash2, Trees, BarChart3, Zap } from 'lucide-react'

const PlatformOverview = () => {
  const features = [
    {
      icon: Zap,
      title: 'Road Intelligence',
      description: 'Real-time road condition monitoring and analysis',
      color: 'from-cyan-500 to-blue-500',
    },
    {
      icon: Trash2,
      title: 'Garbage Detection',
      description: 'Automated waste hotspot identification',
      color: 'from-green-500 to-emerald-500',
    },
    {
      icon: Trees,
      title: 'Tree Monitoring',
      description: 'Environmental health and vegetation tracking',
      color: 'from-lime-500 to-green-500',
    },
    {
      icon: BarChart3,
      title: 'GIS Mapping',
      description: 'Advanced geographical intelligence system',
      color: 'from-indigo-500 to-purple-500',
    },
    {
      icon: BarChart3,
      title: 'AI Analytics',
      description: 'Predictive insights and data visualization',
      color: 'from-orange-500 to-red-500',
    },
    {
      icon: Zap,
      title: 'Real-Time Alerts',
      description: 'Instant notifications and automated responses',
      color: 'from-yellow-500 to-orange-500',
    },
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  }

  return (
    <section id="platform" className="relative py-20 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-96 bg-gradient-to-b from-green-500/10 to-transparent" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 to-green-500 bg-clip-text text-transparent">
              Platform Capabilities
            </span>
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Comprehensive AI-powered solutions for smart city management
          </p>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <motion.div
                key={index}
                variants={itemVariants}
                className="group relative"
                whileHover={{ y: -10 }}
              >
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur -z-10" style={{
                  backgroundImage: `linear-gradient(to right, var(--tw-gradient-from), var(--tw-gradient-to))`,
                }} />
                
                <div className="relative h-full p-8 rounded-2xl glass group-hover:glass-dark transition-all border border-green-500/20 group-hover:border-green-500/50">
                  {/* Icon Container */}
                  <div className="relative mb-6 inline-block">
                    <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center shadow-lg shadow-cyan-500/20 group-hover:shadow-cyan-500/40 transition-all`}>
                      <Icon size={32} className="text-white" />
                    </div>
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-br opacity-20 blur-lg" style={{
                      backgroundImage: `linear-gradient(to right, var(--tw-gradient-from), var(--tw-gradient-to))`,
                    }} />
                  </div>

                  {/* Content */}
                  <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-cyan-300 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-gray-400 text-sm group-hover:text-gray-300 transition-colors mb-4">
                    {feature.description}
                  </p>

                  {/* Mini Chart Animation */}
                  <div className="flex items-end gap-2 h-12 opacity-60 group-hover:opacity-100 transition-opacity">
                    {[30, 45, 60, 40, 55, 35].map((height, i) => (
                      <motion.div
                        key={i}
                        className="flex-1 bg-gradient-to-t from-cyan-500 to-green-500 rounded-t-sm"
                        style={{ height: `${height}%` }}
                        initial={{ height: 0 }}
                        whileInView={{ height: `${height}%` }}
                        transition={{ delay: i * 0.1, duration: 0.5 }}
                      />
                    ))}
                  </div>

                  {/* Hover Indicator */}
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-all">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  </div>
                </div>
              </motion.div>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}

export default PlatformOverview
