import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false)

  const navItems = [
    { label: 'Platform', href: '#platform' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Dashboard', href: '#dashboard' },
    { label: 'Impact', href: '#impact' },
    { label: 'Contact', href: '#contact' },
  ]

  return (
    <nav className="fixed top-0 w-full z-50 glass-dark border-b border-green-500/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="relative">
              <motion.div
                className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-400 to-green-500 flex items-center justify-center"
                whileHover={{ scale: 1.1 }}
              >
                <span className="text-white font-bold text-lg">CE</span>
              </motion.div>
              <div className="absolute inset-0 rounded-lg bg-cyan-500/20 blur-lg group-hover:bg-cyan-500/40 transition-all" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-green-500 bg-clip-text text-transparent">
              CivicEye AI
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <motion.a
                key={item.label}
                href={item.href}
                className="text-gray-300 hover:text-cyan-400 transition-colors text-sm font-medium relative group"
                whileHover={{ y: -2 }}
              >
                {item.label}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-cyan-400 to-green-500 group-hover:w-full transition-all" />
              </motion.a>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <motion.button
              className="px-6 py-2 rounded-lg border border-green-500/50 text-green-400 hover:bg-green-500/10 transition-all text-sm font-medium"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Demo
            </motion.button>
            <motion.button
              className="px-6 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-green-500 text-white font-medium text-sm hover:shadow-lg hover:shadow-cyan-500/50 transition-all"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Get Started
            </motion.button>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-white"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden pb-4 space-y-2"
          >
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="block px-4 py-2 text-gray-300 hover:text-cyan-400 transition-colors"
                onClick={() => setIsOpen(false)}
              >
                {item.label}
              </a>
            ))}
            <div className="flex gap-2 pt-4">
              <button className="flex-1 px-4 py-2 rounded-lg border border-green-500/50 text-green-400 text-sm font-medium">
                Demo
              </button>
              <button className="flex-1 px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-green-500 text-white text-sm font-medium">
                Get Started
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </nav>
  )
}

export default Navbar
