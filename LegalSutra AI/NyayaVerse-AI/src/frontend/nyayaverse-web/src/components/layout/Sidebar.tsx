'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAppSelector, useAppDispatch } from '@/store/hooks'
import { toggleSidebar } from '@/store/slices/uiSlice'
import { logout } from '@/store/slices/authSlice'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Scale, LayoutDashboard, MessageSquare, Search, FileText, BookOpen,
  BarChart3, Settings, LogOut, ChevronLeft, ChevronRight, Bell,
  Gavel, Brain, Upload, Users, Shield, Building2, FileSearch
} from 'lucide-react'
import clsx from 'clsx'

const NAV_ITEMS = [
  { section: 'Main' },
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: [] },
  { href: '/chat', icon: MessageSquare, label: 'AI Legal Assistant', roles: [], badge: 'AI' },
  { href: '/case-analysis', icon: Brain, label: 'Case Analysis', roles: [], badge: 'AI' },
  { href: '/search', icon: Search, label: 'Legal Search', roles: [] },

  { section: 'Legal Resources' },
  { href: '/constitution', icon: BookOpen, label: 'Constitution Explorer', roles: [] },
  { href: '/judgments', icon: Gavel, label: 'Judgment Analysis', roles: [] },
  { href: '/drafting', icon: FileText, label: 'Legal Drafting', roles: [] },
  { href: '/documents', icon: Upload, label: 'My Documents', roles: [] },

  { section: 'Analytics' },
  { href: '/analytics', icon: BarChart3, label: 'Analytics Dashboard', roles: ['SystemAdmin', 'Judge', 'GovernmentOfficial'] },
  { href: '/courts', icon: Building2, label: 'Court Search', roles: [] },

  { section: 'Account' },
  { href: '/notifications', icon: Bell, label: 'Notifications', roles: [] },
  { href: '/profile', icon: Users, label: 'My Profile', roles: [] },
  { href: '/admin', icon: Shield, label: 'Admin Panel', roles: ['SystemAdmin'] },
  { href: '/settings', icon: Settings, label: 'Settings', roles: [] },
]

export function Sidebar() {
  const dispatch = useAppDispatch()
  const pathname = usePathname()
  const { user } = useAppSelector(state => state.auth)
  const sidebarOpen = useAppSelector(state => state.ui.sidebarOpen)

  const visibleItems = NAV_ITEMS.filter(item => {
    if ('section' in item) return true
    if (!item.roles.length) return true
    return item.roles.some(r => user?.roles.includes(r))
  })

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 bg-black/50 z-20"
            onClick={() => dispatch(toggleSidebar())}
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={{ width: sidebarOpen ? 256 : 64 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="fixed top-0 left-0 h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800
          z-30 flex flex-col overflow-hidden shadow-sm"
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-4 border-b border-gray-200 dark:border-gray-800 min-h-[64px]">
          <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-saffron-500 to-primary-600 flex items-center justify-center">
            <Scale className="w-4 h-4 text-white" />
          </div>
          <AnimatePresence>
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="overflow-hidden whitespace-nowrap"
              >
                <p className="text-sm font-bold text-gray-900 dark:text-white leading-tight">NyayaVerse AI</p>
                <p className="text-[10px] text-gray-500 dark:text-gray-400">न्यायवर्स एआई</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {visibleItems.map((item, idx) => {
            if ('section' in item) {
              return sidebarOpen ? (
                <p key={idx} className="px-3 py-2 text-[10px] font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                  {item.section}
                </p>
              ) : <div key={idx} className="h-px mx-2 my-2 bg-gray-200 dark:bg-gray-700" />
            }

            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))

            return (
              <Link key={item.href} href={item.href} className={clsx(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 group relative',
                isActive
                  ? 'bg-primary-50 dark:bg-primary-950 text-primary-700 dark:text-primary-300'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100'
              )}>
                <item.icon className={clsx('flex-shrink-0 w-4.5 h-4.5', isActive ? 'text-primary-600 dark:text-primary-400' : '')} />
                <AnimatePresence>
                  {sidebarOpen && (
                    <motion.span
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex-1 whitespace-nowrap overflow-hidden"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
                {sidebarOpen && item.badge && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300">
                    {item.badge}
                  </span>
                )}
                {!sidebarOpen && (
                  <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded whitespace-nowrap
                    opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                    {item.label}
                  </div>
                )}
              </Link>
            )
          })}
        </nav>

        {/* User info + logout */}
        <div className="border-t border-gray-200 dark:border-gray-800 p-3">
          <button
            onClick={() => dispatch(logout())}
            className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            <AnimatePresence>
              {sidebarOpen && (
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  Sign Out
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>

        {/* Toggle button */}
        <button
          onClick={() => dispatch(toggleSidebar())}
          className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700
            flex items-center justify-center shadow-sm hover:shadow-md transition-shadow text-gray-500 dark:text-gray-400"
        >
          {sidebarOpen ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
        </button>
      </motion.aside>
    </>
  )
}
