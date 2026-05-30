import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

const CallToAction = () => {
  return (
    <section id="contact" className="relative py-20 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/5 via-green-500/5 to-transparent" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full rounded-full blur-3xl bg-gradient-to-r from-cyan-500/10 to-green-500/10" />
      </div>

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-center space-y-8"
        >
          {/* Headline */}
          <h2 className="text-4xl md:text-6xl font-bold">
            <span className="bg-gradient-to-r from-cyan-400 via-green-400 to-cyan-400 bg-clip-text text-transparent">
              Build Safer and Greener Cities with AI
            </span>
          </h2>

          {/* Subheading */}
          <p className="text-xl text-gray-300 max-w-2xl mx-auto leading-relaxed">
            Join thousands of municipalities transforming urban infrastructure with intelligent monitoring and proactive maintenance
          </p>

          {/* CTA Buttons */}
          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center pt-8"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: '0 0 50px rgba(34, 211, 238, 0.5)' }}
              whileTap={{ scale: 0.95 }}
              className="px-10 py-4 rounded-lg bg-gradient-to-r from-cyan-500 to-green-500 text-white font-semibold text-lg flex items-center justify-center gap-2 hover:shadow-xl transition-all"
            >
              Contact Us <ArrowRight size={20} />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-10 py-4 rounded-lg border-2 border-cyan-500/50 text-cyan-400 font-semibold text-lg hover:bg-cyan-500/10 transition-all"
            >
              Schedule Demo
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-10 py-4 rounded-lg border-2 border-green-500/50 text-green-400 font-semibold text-lg hover:bg-green-500/10 transition-all"
            >
              Pilot Program
            </motion.button>
          </motion.div>

          {/* Trust Badges */}
          <motion.div
            className="pt-12 flex flex-wrap justify-center gap-8 text-gray-400"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <div className="flex items-center gap-2">
              <span className="text-2xl">🏆</span>
              <span>ISO 27001 Certified</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">🔒</span>
              <span>Enterprise Security</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">📊</span>
              <span>99.9% Uptime SLA</span>
            </div>
          </motion.div>
        </motion.div>

        {/* Decorative Elements */}
        <motion.div
          className="absolute top-0 left-0 w-40 h-40 bg-cyan-500/10 rounded-full blur-3xl -z-10"
          animate={{ y: [0, 20, 0], x: [0, -10, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
        />
        <motion.div
          className="absolute bottom-0 right-0 w-40 h-40 bg-green-500/10 rounded-full blur-3xl -z-10"
          animate={{ y: [0, -20, 0], x: [0, 10, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
        />
      </div>
    </section>
  )
}

export default CallToAction
