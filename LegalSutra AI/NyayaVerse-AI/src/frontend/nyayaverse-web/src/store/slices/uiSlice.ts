import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

interface UiState {
  darkMode: boolean
  sidebarOpen: boolean
  language: string
  isGlobalLoading: boolean
  notifications: AppNotification[]
}

export interface AppNotification {
  id: string
  type: 'info' | 'success' | 'warning' | 'error'
  title: string
  message: string
  read: boolean
  timestamp: string
}

const prefersDark = typeof window !== 'undefined'
  ? window.matchMedia('(prefers-color-scheme: dark)').matches
  : false

const initialState: UiState = {
  darkMode: typeof window !== 'undefined'
    ? localStorage.getItem('darkMode') === 'true' || (!localStorage.getItem('darkMode') && prefersDark)
    : false,
  sidebarOpen: true,
  language: typeof window !== 'undefined' ? localStorage.getItem('language') || 'en' : 'en',
  isGlobalLoading: false,
  notifications: [],
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleDarkMode(state) {
      state.darkMode = !state.darkMode
      if (typeof window !== 'undefined') localStorage.setItem('darkMode', String(state.darkMode))
    },
    setDarkMode(state, action: PayloadAction<boolean>) {
      state.darkMode = action.payload
      if (typeof window !== 'undefined') localStorage.setItem('darkMode', String(action.payload))
    },
    toggleSidebar(state) { state.sidebarOpen = !state.sidebarOpen },
    setSidebarOpen(state, action: PayloadAction<boolean>) { state.sidebarOpen = action.payload },
    setLanguage(state, action: PayloadAction<string>) {
      state.language = action.payload
      if (typeof window !== 'undefined') localStorage.setItem('language', action.payload)
    },
    setGlobalLoading(state, action: PayloadAction<boolean>) { state.isGlobalLoading = action.payload },
    addNotification(state, action: PayloadAction<Omit<AppNotification, 'id' | 'read' | 'timestamp'>>) {
      state.notifications.unshift({
        ...action.payload,
        id: crypto.randomUUID(),
        read: false,
        timestamp: new Date().toISOString(),
      })
    },
    markNotificationRead(state, action: PayloadAction<string>) {
      const n = state.notifications.find(n => n.id === action.payload)
      if (n) n.read = true
    },
    markAllNotificationsRead(state) {
      state.notifications.forEach(n => { n.read = true })
    },
    clearNotifications(state) { state.notifications = [] },
  },
})

export const {
  toggleDarkMode, setDarkMode, toggleSidebar, setSidebarOpen,
  setLanguage, setGlobalLoading, addNotification, markNotificationRead,
  markAllNotificationsRead, clearNotifications
} = uiSlice.actions
export default uiSlice.reducer
