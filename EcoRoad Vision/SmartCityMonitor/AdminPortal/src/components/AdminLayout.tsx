import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { logout } from '../store/authSlice';

const navItems = [
  { to: '/admin',               label: 'Dashboard',        icon: '📊', exact: true },
  { to: '/admin/issues',        label: 'Issues',           icon: '🔴' },
  { to: '/admin/garbage',       label: 'Garbage',          icon: '🗑️' },
  { to: '/admin/trees',         label: 'Trees',            icon: '🌳' },
  { to: '/admin/map',           label: 'GIS Map',          icon: '🗺️' },
  { to: '/admin/analytics',     label: 'Analytics',        icon: '📈' },
  { to: '/admin/users',         label: 'Users',            icon: '👥' },
  { to: '/admin/assignments',   label: 'Assignments',      icon: '📋' },
  { to: '/admin/notifications', label: 'Notifications',    icon: '🔔' },
  { to: '/admin/reports',       label: 'Reports',          icon: '📄' },
  { to: '/admin/audit',         label: 'Audit Logs',       icon: '🔍' },
  { to: '/admin/settings',      label: 'Settings',         icon: '⚙️' },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user } = useAppSelector(s => s.auth);

  async function handleLogout() {
    await dispatch(logout());
    navigate('/login');
  }

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden">
      {/* Sidebar */}
      <AnimatePresence initial={false}>
        {sidebarOpen && (
          <motion.aside
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 240, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex-shrink-0 bg-slate-900 border-r border-slate-700/50 flex flex-col overflow-hidden"
          >
            {/* Logo */}
            <div className="px-5 py-4 border-b border-slate-700/50">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">SC</div>
                <div className="min-w-0">
                  <div className="font-bold text-sm text-white truncate">EcoRoad Admin</div>
                  <div className="text-xs text-slate-500">Smart City Monitor</div>
                </div>
              </div>
            </div>

            {/* Nav */}
            <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
              {navItems.map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.exact}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                    }`
                  }
                >
                  <span className="text-base">{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </NavLink>
              ))}
            </nav>

            {/* User */}
            <div className="px-3 py-3 border-t border-slate-700/50">
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-800/50">
                <div className="w-7 h-7 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-xs font-bold flex-shrink-0">
                  {user?.firstName?.[0] ?? 'A'}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-slate-300 truncate">{user?.fullName ?? 'Admin User'}</div>
                  <div className="text-xs text-slate-500 truncate">{user?.role ?? 'Admin'}</div>
                </div>
                <button onClick={handleLogout} title="Logout"
                  className="text-slate-500 hover:text-red-400 transition-colors text-sm flex-shrink-0">
                  ⏻
                </button>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="bg-slate-900/80 border-b border-slate-700/50 backdrop-blur px-4 py-3 flex items-center gap-3 flex-shrink-0">
          <button onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/50 transition-all">
            {sidebarOpen ? '◀' : '▶'}
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-2 text-xs text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live Monitoring Active
          </div>
          <button className="relative p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/50 transition-all">
            🔔
            <span className="absolute top-0.5 right-0.5 w-2 h-2 bg-red-500 rounded-full" />
          </button>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-5">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
