'use client'

import { useState } from 'react'
import { useAppSelector, useAppDispatch } from '@/store/hooks'
import { toggleDarkMode } from '@/store/slices/uiSlice'
import { Bell, Sun, Moon, Search, Languages, ChevronDown, User } from 'lucide-react'
import { setLanguage } from '@/store/slices/uiSlice'
import Link from 'next/link'

const LANGUAGES = [
  { code: 'en', name: 'English' }, { code: 'hi', name: 'हिंदी' }, { code: 'ta', name: 'தமிழ்' },
  { code: 'te', name: 'తెలుగు' }, { code: 'kn', name: 'ಕನ್ನಡ' }, { code: 'ml', name: 'മലയാളം' },
  { code: 'bn', name: 'বাংলা' }, { code: 'mr', name: 'मराठी' },
]

export function Header() {
  const dispatch = useAppDispatch()
  const { user } = useAppSelector(state => state.auth)
  const { darkMode, language, notifications } = useAppSelector(state => state.ui)
  const [langMenuOpen, setLangMenuOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <header className="h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-4 flex items-center justify-between sticky top-0 z-20">
      {/* Search bar */}
      <div className="flex-1 max-w-lg">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search laws, judgments, cases... (Cmd+K)"
            className="w-full pl-10 pr-4 py-2 text-sm bg-gray-100 dark:bg-gray-800 rounded-lg border border-transparent
              focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white dark:focus:bg-gray-700
              text-gray-700 dark:text-gray-200 placeholder-gray-400"
            onFocus={() => {}} // could open a full search modal
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 hidden sm:flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono text-gray-400 dark:text-gray-500 bg-gray-200 dark:bg-gray-700">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2 ml-4">
        {/* Language switcher */}
        <div className="relative">
          <button
            onClick={() => setLangMenuOpen(!langMenuOpen)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-gray-600 dark:text-gray-400
              hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <Languages className="w-4 h-4" />
            <span className="hidden sm:block">{LANGUAGES.find(l => l.code === language)?.name || 'EN'}</span>
            <ChevronDown className="w-3 h-3" />
          </button>
          {langMenuOpen && (
            <div className="absolute right-0 top-full mt-1 w-40 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-lg z-50 overflow-hidden">
              {LANGUAGES.map(lang => (
                <button
                  key={lang.code}
                  onClick={() => { dispatch(setLanguage(lang.code)); setLangMenuOpen(false) }}
                  className={`w-full px-4 py-2.5 text-left text-sm transition-colors
                    ${language === lang.code
                      ? 'bg-primary-50 dark:bg-primary-950 text-primary-700 dark:text-primary-300 font-medium'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                >
                  {lang.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Dark mode toggle */}
        <button
          onClick={() => dispatch(toggleDarkMode())}
          className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          aria-label="Toggle dark mode"
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notifications */}
        <Link href="/notifications" className="relative p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 w-4 h-4 flex items-center justify-center text-[10px] font-bold
              bg-red-500 text-white rounded-full">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Link>

        {/* Profile */}
        <div className="relative">
          <button
            onClick={() => setProfileMenuOpen(!profileMenuOpen)}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-500 to-saffron-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {user?.fullName?.[0]?.toUpperCase() || <User className="w-3.5 h-3.5" />}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-medium text-gray-900 dark:text-white leading-tight">{user?.fullName}</p>
              <p className="text-[10px] text-gray-500 dark:text-gray-400">{user?.userType}</p>
            </div>
            <ChevronDown className="w-3 h-3 text-gray-400" />
          </button>
          {profileMenuOpen && (
            <div className="absolute right-0 top-full mt-1 w-48 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-lg z-50 overflow-hidden">
              <Link href="/profile" className="block px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700" onClick={() => setProfileMenuOpen(false)}>
                My Profile
              </Link>
              <Link href="/settings" className="block px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700" onClick={() => setProfileMenuOpen(false)}>
                Settings
              </Link>
              <hr className="border-gray-200 dark:border-gray-700" />
              <button className="w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950 text-left">
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
