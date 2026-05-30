import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const navLinks = [
  { to: '/',           label: 'Home',        icon: '🏠' },
  { to: '/map',        label: 'Live Map',    icon: '🗺️' },
  { to: '/analytics',  label: 'Analytics',   icon: '📊' },
  { to: '/trees',      label: 'Trees',       icon: '🌳' },
  { to: '/environment',label: 'Environment', icon: '🌿' },
  { to: '/reports',    label: 'Reports',     icon: '📋' },
  { to: '/awareness',  label: 'Awareness',   icon: '💡' },
  { to: '/citizens',   label: 'Citizens',    icon: '👥' },
  { to: '/about',      label: 'About',       icon: 'ℹ️' },
  { to: '/contact',    label: 'Contact',     icon: '📞' },
];

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location]);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  return (
    <div className={`min-h-screen ${darkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'} transition-colors duration-300`}>
      {/* Navbar */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-slate-900/95 backdrop-blur-md shadow-lg border-b border-slate-700/50'
          : 'bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <NavLink to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-white font-bold text-sm">SC</div>
              <span className="font-bold text-lg bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                EcoRoad Vision
              </span>
            </NavLink>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1">
              {navLinks.map(link => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    `px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-700/50'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-3">
              {/* Dark mode toggle */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 rounded-lg bg-slate-700/50 text-slate-300 hover:text-white hover:bg-slate-600/50 transition-all"
                aria-label="Toggle dark mode"
              >
                {darkMode ? '☀️' : '🌙'}
              </button>

              {/* Report Issue CTA */}
              <NavLink
                to="/reports"
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                📍 Report Issue
              </NavLink>

              {/* Mobile menu button */}
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="lg:hidden p-2 rounded-lg bg-slate-700/50 text-slate-300"
              >
                {menuOpen ? '✕' : '☰'}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-slate-900/98 backdrop-blur-md border-t border-slate-700/50"
            >
              <div className="px-4 py-3 grid grid-cols-2 gap-1">
                {navLinks.map(link => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === '/'}
                    className={({ isActive }) =>
                      `flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                        isActive ? 'bg-emerald-500/20 text-emerald-400' : 'text-slate-300 hover:bg-slate-700/50'
                      }`
                    }
                  >
                    <span>{link.icon}</span>
                    {link.label}
                  </NavLink>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Page Content */}
      <main className="pt-16">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-700/50 py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold">SC</div>
                <span className="font-bold text-emerald-400">EcoRoad Vision</span>
              </div>
              <p className="text-slate-400 text-sm">AI-powered Smart City monitoring for safer roads, cleaner environments, and smarter urban living.</p>
            </div>
            <div>
              <h4 className="font-semibold text-slate-200 mb-3">Platform</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                {['Live Map', 'Analytics', 'Trees', 'Environment'].map(l => (
                  <li key={l}><NavLink to={`/${l.toLowerCase().replace(' ', '')}`} className="hover:text-emerald-400 transition-colors">{l}</NavLink></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-slate-200 mb-3">Community</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                {['Reports', 'Awareness', 'Citizens', 'Contact'].map(l => (
                  <li key={l}><NavLink to={`/${l.toLowerCase()}`} className="hover:text-emerald-400 transition-colors">{l}</NavLink></li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-slate-200 mb-3">Stats</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-slate-400"><span>Issues Detected</span><span className="text-emerald-400 font-mono">12,847</span></div>
                <div className="flex justify-between text-slate-400"><span>Resolved</span><span className="text-cyan-400 font-mono">9,203</span></div>
                <div className="flex justify-between text-slate-400"><span>Trees Mapped</span><span className="text-green-400 font-mono">34,512</span></div>
                <div className="flex justify-between text-slate-400"><span>Contributors</span><span className="text-purple-400 font-mono">1,284</span></div>
              </div>
            </div>
          </div>
          <div className="border-t border-slate-700/50 mt-8 pt-6 text-center text-sm text-slate-500">
            © {new Date().getFullYear()} EcoRoad Vision. Built for Smart City Innovation.
          </div>
        </div>
      </footer>
    </div>
  );
}
