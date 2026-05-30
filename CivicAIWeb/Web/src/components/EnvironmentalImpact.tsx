import { motion } from 'framer-motion'
import { Leaf, Droplets, Wind, Sun } from 'lucide-react'

const EnvironmentalImpact = () => {
  const metrics = [
    {
      icon: Leaf,
      label: 'Trees Monitored',
      value: '1.2M',
      change: '+18%',
      color: 'green',
    },
    {
      icon: Droplets,
      label: 'Water Quality Improved',
      value: '65%',
      change: '+12%',
      color: 'blue',
    },
    {
      icon: Wind,
      label: 'Air Quality Score',
      value: '8.5/10',
      change: '+2.3',
      color: 'cyan',
    },
    {
      icon: Sun,
      label: 'Green Coverage',
      value: '42%',
      change: '+25%',
      color: 'lime',
    },
  ]

  return (
    <section className="relative py-20 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0">
        <div className="absolute top-0 right-0 w-96 h-96 bg-green-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-green-400 to-cyan-400 bg-clip-text text-transparent">
              Environmental Transformation
            </span>
          </h2>
          <p className="text-gray-400 text-lg">
            Real data from cities actively using CivicEye AI
          </p>
        </motion.div>

        {/* Environmental Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {metrics.map((metric, index) => {
            const Icon = metric.icon
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative group"
              >
                <div className="p-6 rounded-2xl glass border border-green-500/30 group-hover:border-green-500/60 transition-all overflow-hidden">
                  <div className="relative">
                    <div className="flex items-center justify-between mb-4">
                      <Icon className="text-green-400" size={32} />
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
                      className="text-2xl font-bold text-white"
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      transition={{ delay: index * 0.1 + 0.1 }}
                    >
                      {metric.value}
                    </motion.p>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Call to Action */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <p className="text-gray-300 text-lg mb-8">
            Every day, CivicEye AI processes millions of data points to create <br />
            <span className="text-transparent bg-gradient-to-r from-green-400 to-cyan-400 bg-clip-text font-semibold">
              a cleaner, smarter, and more sustainable future for our cities
            </span>
          </p>
        </motion.div>
      </div>
    </section>
  )
}

export default EnvironmentalImpact
