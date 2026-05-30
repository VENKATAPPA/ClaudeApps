import { createSlice, type PayloadAction } from '@reduxjs/toolkit'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: string
  citations?: LegalCitation[]
  confidenceScore?: number
  isStreaming?: boolean
  category?: string
}

export interface LegalCitation {
  source: string
  title: string
  section?: string
  url?: string
  relevanceScore: number
}

export interface ChatSession {
  id: string
  title: string
  messages: ChatMessage[]
  language: string
  createdAt: string
  lastMessageAt?: string
}

interface ChatState {
  sessions: ChatSession[]
  activeSessionId: string | null
  isLoading: boolean
  isStreaming: boolean
  streamingContent: string
  error: string | null
  language: string
  voiceEnabled: boolean
}

const initialState: ChatState = {
  sessions: [],
  activeSessionId: null,
  isLoading: false,
  isStreaming: false,
  streamingContent: '',
  error: null,
  language: 'en',
  voiceEnabled: false,
}

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    createSession(state, action: PayloadAction<{ language?: string }>) {
      const session: ChatSession = {
        id: crypto.randomUUID(),
        title: 'New Legal Conversation',
        messages: [],
        language: action.payload.language || state.language,
        createdAt: new Date().toISOString(),
      }
      state.sessions.unshift(session)
      state.activeSessionId = session.id
    },

    setActiveSession(state, action: PayloadAction<string>) {
      state.activeSessionId = action.payload
    },

    addMessage(state, action: PayloadAction<{ sessionId: string; message: ChatMessage }>) {
      const session = state.sessions.find(s => s.id === action.payload.sessionId)
      if (session) {
        session.messages.push(action.payload.message)
        session.lastMessageAt = new Date().toISOString()
        if (session.messages.length === 2)
          session.title = action.payload.message.content.slice(0, 60) + '...'
      }
    },

    updateStreamingMessage(state, action: PayloadAction<string>) {
      state.streamingContent += action.payload
      state.isStreaming = true
    },

    finalizeStreamingMessage(state, action: PayloadAction<{ sessionId: string; citations?: LegalCitation[]; confidence?: number }>) {
      const session = state.sessions.find(s => s.id === action.payload.sessionId)
      if (session && state.streamingContent) {
        session.messages.push({
          id: crypto.randomUUID(),
          role: 'assistant',
          content: state.streamingContent,
          timestamp: new Date().toISOString(),
          citations: action.payload.citations,
          confidenceScore: action.payload.confidence,
        })
        session.lastMessageAt = new Date().toISOString()
      }
      state.streamingContent = ''
      state.isStreaming = false
    },

    setLoading(state, action: PayloadAction<boolean>) { state.isLoading = action.payload },
    setError(state, action: PayloadAction<string | null>) { state.error = action.payload },
    setLanguage(state, action: PayloadAction<string>) { state.language = action.payload },
    toggleVoice(state) { state.voiceEnabled = !state.voiceEnabled },
    deleteSession(state, action: PayloadAction<string>) {
      state.sessions = state.sessions.filter(s => s.id !== action.payload)
      if (state.activeSessionId === action.payload)
        state.activeSessionId = state.sessions[0]?.id || null
    },
  },
})

export const {
  createSession, setActiveSession, addMessage, updateStreamingMessage,
  finalizeStreamingMessage, setLoading, setError, setLanguage, toggleVoice, deleteSession
} = chatSlice.actions
export default chatSlice.reducer
