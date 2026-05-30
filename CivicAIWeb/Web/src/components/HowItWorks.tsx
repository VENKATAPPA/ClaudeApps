import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

const HowItWorks = () => {
  const steps = [
    {
      number: '01',
      title: 'Data Collection',
      description: 'Mobile app captures road & environmental data via AI scanning',
      icon: '📱',
    },
    {
      number: '02',
      title: 'AI Processing',
      description: 'YOLOv8 AI processes images for pothole, garbage & tree detection',
      icon: '🧠',
    },
    {
      number: '03',
      title: 'GPS Tagging',
      description: 'Issues automatically tagged with precise geographic coordinates',
      icon: '📍',
    },
    {
      number: '04',
      title: 'Data Analytics',
      description: 'Real-time analysis and pattern recognition for insights',
      icon: '📊',
    },
    {
      number: '05',
      title: 'Municipality Dashboard',
      description: 'Centralized platform for government officials and teams',
      icon: '🏛️',
    },
    {
      number: '06',
      title: 'Action & Resolution',
      description: 'Automated workflows for road repair and environmental cleanup',
      icon: '✅',
    },
  ]

  return (
    <section id="how-it-works" className="relative py-20 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-96 bg-gradient-to-t from-cyan-500/10 to-transparent" />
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
              How It Works
            </span>
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            A seamless workflow from data collection to city transformation
          </p>
        </motion.div>

        {/* Steps Container */}
        <div className="relative">
          {/* Connecting Line */}
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500/0 via-green-500/50 to-cyan-500/0 hidden lg:block -translate-y-1/2" />

          {/* Steps Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative group"
              >
                {/* Card */}
                <div className="relative h-full p-8 rounded-2xl glass border border-green-500/20 group-hover:border-green-500/50 transition-all overflow-hidden">
                  {/* Background Glow */}
                  <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-green-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />

                  {/* Number Badge */}
                  <div className="relative mb-6">
                    <div className="inline-block">
                      <span className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-green-500 bg-clip-text text-transparent">
                        {step.number}
                      </span>
                    </div>
                    <div className="absolute -inset-4 rounded-lg bg-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity blur" />
                  </div>

                  {/* Icon */}
                  <div className="text-5xl mb-4">{step.icon}</div>

                  {/* Content */}
                  <h3 className="text-xl font-semibold text-white mb-3">
                    {step.title}
                  </h3>
                  <p className="text-gray-400 mb-6 leading-relaxed">
                    {step.description}
                  </p>

                  {/* Arrow */}
                  {index < steps.length - 1 && (
                    <motion.div
                      className="absolute -right-4 top-1/2 -translate-y-1/2 hidden lg:block"
                      animate={{ x: [0, 5, 0] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <ArrowRight className="text-green-500 opacity-50" size={24} />
                    </motion.div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Final CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-center mt-16"
        >
          <p className="text-gray-400 text-lg mb-6">
            Ready to transform your city?
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-8 py-4 rounded-lg bg-gradient-to-r from-cyan-500 to-green-500 text-white font-semibold hover:shadow-lg hover:shadow-cyan-500/50 transition-all"
          >
            Get Started Today
          </motion.button>
        </motion.div>
      </div>
    </section>
  )
}

export default HowItWorks
