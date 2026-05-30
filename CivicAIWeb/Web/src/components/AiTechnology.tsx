import { motion } from 'framer-motion'
import { Zap, Brain, Map as MapIcon, Smartphone, Radio } from 'lucide-react'

const AiTechnology = () => {
  const technologies = [
    {
      icon: Brain,
      title: 'YOLOv8 AI',
      description: 'State-of-the-art object detection for infrastructure assessment',
      features: ['Real-time Processing', '99.2% Accuracy', 'Edge Computing'],
    },
    {
      icon: MapIcon,
      title: 'GIS Intelligence',
      description: 'Advanced geospatial analysis and mapping capabilities',
      features: ['Heatmap Analysis', 'Spatial Queries', 'Layer Integration'],
    },
    {
      icon: Radio,
      title: 'Real-Time Analytics',
      description: 'Instant data processing and anomaly detection',
      features: ['Live Streaming', 'Pattern Recognition', 'Predictive Modeling'],
    },
    {
      icon: Smartphone,
      title: 'Mobile Edge AI',
      description: 'Decentralized AI processing on mobile devices',
      features: ['Offline Processing', 'Battery Optimized', 'Low Latency'],
    },
  ]

  return (
    <section className="relative py-20 overflow-hidden bg-gradient-to-b from-transparent via-cyan-500/5 to-transparent">
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 to-green-500 bg-clip-text text-transparent">
              AI Technology Stack
            </span>
          </h2>
          <p className="text-gray-400 text-lg">
            Cutting-edge machine learning powering civic intelligence
          </p>
        </motion.div>

        {/* Tech Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {technologies.map((tech, index) => {
            const Icon = tech.icon
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="group relative"
                whileHover={{ scale: 1.02 }}
              >
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-cyan-500/10 to-green-500/10 opacity-0 group-hover:opacity-100 transition-opacity blur-xl" />
                
                <div className="relative h-full p-8 rounded-2xl glass border border-green-500/30 group-hover:border-green-500/60 transition-all overflow-hidden">
                  {/* Background Animation */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-green-500/5 opacity-0 group-hover:opacity-100"
                    animate={{ rotate: [0, 360] }}
                    transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                  />

                  {/* Content */}
                  <div className="relative">
                    {/* Icon */}
                    <div className="mb-6">
                      <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-cyan-500 to-green-500 flex items-center justify-center shadow-lg shadow-cyan-500/20 group-hover:shadow-cyan-500/40 transition-all transform group-hover:scale-110 group-hover:rotate-12">
                        <Icon size={32} className="text-white" />
                      </div>
                    </div>

                    {/* Title & Description */}
                    <h3 className="text-2xl font-semibold text-white mb-3">
                      {tech.title}
                    </h3>
                    <p className="text-gray-400 mb-6 leading-relaxed">
                      {tech.description}
                    </p>

                    {/* Features */}
                    <div className="flex flex-wrap gap-2">
                      {tech.features.map((feature, i) => (
                        <motion.span
                          key={i}
                          className="px-3 py-1 rounded-full bg-gradient-to-r from-cyan-500/10 to-green-500/10 border border-green-500/30 text-green-400 text-sm font-medium"
                          whileHover={{ scale: 1.1 }}
                        >
                          {feature}
                        </motion.span>
                      ))}
                    </div>
                  </div>

                  {/* Pulse Effect */}
                  <motion.div
                    className="absolute top-4 right-4 w-3 h-3 rounded-full bg-green-500 opacity-0 group-hover:opacity-100"
                    animate={{ scale: [1, 1.5, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* AI Benefits */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="mt-16 p-8 rounded-2xl glass border border-green-500/30"
        >
          <div className="flex items-center gap-4 mb-6">
            <Zap className="text-green-500" size={32} />
            <h3 className="text-2xl font-semibold text-white">AI Advantages</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { title: '24/7 Monitoring', desc: 'Continuous infrastructure surveillance' },
              { title: 'Cost Effective', desc: '70% reduction in manual inspections' },
              { title: 'Scalable', desc: 'Handles city-wide deployments effortlessly' },
            ].map((benefit, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <h4 className="text-lg font-semibold text-cyan-400 mb-2">
                  {benefit.title}
                </h4>
                <p className="text-gray-400">{benefit.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default AiTechnology
