import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import AnimatedParticles from './AnimatedParticles'

const Hero = () => {
  const [scrollY, setScrollY] = useState(0)

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: 'easeOut' },
    },
  }

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Background Elements */}
      <AnimatedParticles />
      
      {/* Animated Background Grid */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0" style={{
          backgroundImage: `linear-gradient(rgba(34, 197, 94, 0.1) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(34, 197, 94, 0.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px',
          transform: `translateY(${scrollY * 0.5}px)`,
        }} />
      </div>

      {/* Radial Gradient Background */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-green-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-8"
        >
          {/* Logo Animation */}
          <motion.div
            variants={itemVariants}
            className="flex justify-center mb-8"
          >
            <motion.div
              animate={{ 
                rotateY: [0, 360],
                scale: [1, 1.1, 1],
              }}
              transition={{ duration: 3, repeat: Infinity }}
              className="relative"
            >
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-cyan-400 to-green-500 flex items-center justify-center shadow-2xl shadow-cyan-500/50">
                <span className="text-4xl font-bold text-white">CE</span>
              </div>
              <div className="absolute inset-0 rounded-2xl bg-cyan-500/20 blur-2xl" />
            </motion.div>
          </motion.div>

          {/* Main Heading */}
          <motion.div variants={itemVariants} className="space-y-4">
            <h1 className="text-5xl md:text-7xl font-bold">
              <span className="bg-gradient-to-r from-cyan-400 via-green-400 to-cyan-400 bg-clip-text text-transparent">
                CivicEye AI
              </span>
            </h1>
            <h2 className="text-xl md:text-3xl text-gray-300 font-light">
              AI-Powered Smart Road & Environmental Intelligence Platform
            </h2>
          </motion.div>

          {/* Tagline */}
          <motion.div
            variants={itemVariants}
            className="relative inline-block w-full"
          >
            <div className="inline-block px-6 py-3 rounded-full glass border-2 border-green-500/50">
              <p className="text-lg md:text-xl text-transparent bg-gradient-to-r from-cyan-400 to-green-500 bg-clip-text font-semibold">
                See Every Road. Protect Every City.
              </p>
            </div>
          </motion.div>

          {/* Description */}
          <motion.p
            variants={itemVariants}
            className="text-gray-400 text-lg max-w-2xl mx-auto"
          >
            Transform urban infrastructure with real-time road monitoring, pothole detection, 
            environmental tracking, and AI-powered civic intelligence
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col sm:flex-row gap-4 justify-center pt-8"
          >
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: '0 0 40px rgba(34, 211, 238, 0.5)' }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-4 rounded-lg bg-gradient-to-r from-cyan-500 to-green-500 text-white font-semibold text-lg hover:shadow-lg transition-all"
            >
              Explore Platform
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05, borderColor: '#22c55e' }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-4 rounded-lg border-2 border-cyan-500/50 text-cyan-400 font-semibold text-lg hover:bg-cyan-500/10 transition-all"
            >
              Watch Demo
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-4 rounded-lg border-2 border-green-500/50 text-green-400 font-semibold text-lg hover:bg-green-500/10 transition-all"
            >
              Request Pilot
            </motion.button>
          </motion.div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 text-cyan-400"
        >
          <ChevronDown size={32} />
        </motion.div>
      </div>
    </section>
  )
}

export default Hero
