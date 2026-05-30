'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { useAppSelector, useAppDispatch } from '@/store/hooks'
import {
  createSession, addMessage, updateStreamingMessage,
  finalizeStreamingMessage, setLoading, deleteSession, type ChatMessage
} from '@/store/slices/chatSlice'
import { motion, AnimatePresence } from 'framer-motion'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import {
  Send, Mic, MicOff, Plus, Trash2, MessageSquare, Scale, BookOpen,
  FileText, Gavel, AlertCircle, Copy, ThumbsUp, ThumbsDown, Loader2, Languages
} from 'lucide-react'
import { apiClient } from '@/lib/api-client'
import toast from 'react-hot-toast'

const SUGGESTED_QUERIES = [
  { text: 'Explain Article 21 of the Constitution', category: 'Constitution' },
  { text: 'What are the bail conditions under BNSS 2023?', category: 'Criminal Law' },
  { text: 'Draft a legal notice for property dispute', category: 'Drafting' },
  { text: 'What is Section 302 of IPC?', category: 'IPC/BNS' },
  { text: 'How to file an FIR? Steps and rights', category: 'FIR Guidance' },
  { text: 'Explain fundamental rights under the Constitution', category: 'Constitution' },
]

export default function ChatPage() {
  const dispatch = useAppDispatch()
  const { sessions, activeSessionId, isStreaming, streamingContent, language } = useAppSelector(state => state.chat)
  const [input, setInput] = useState('')
  const [isListening, setIsListening] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  const activeSession = sessions.find(s => s.id === activeSessionId)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [activeSession?.messages, streamingContent])

  useEffect(() => {
    if (!activeSessionId) dispatch(createSession({ language }))
  }, [])

  const handleNewChat = () => dispatch(createSession({ language }))

  const handleSend = useCallback(async (text?: string) => {
    const query = text || input.trim()
    if (!query || !activeSessionId) return

    setInput('')
    dispatch(setLoading(true))

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: query,
      timestamp: new Date().toISOString(),
    }
    dispatch(addMessage({ sessionId: activeSessionId, message: userMsg }))

    const history = activeSession?.messages.slice(-10).map(m => ({ role: m.role as string, content: m.content })) || []

    try {
      abortControllerRef.current = new AbortController()
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/chat/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
        },
        body: JSON.stringify({ query, language, history, sessionId: activeSessionId }),
        signal: abortControllerRef.current.signal,
      })

      if (!response.ok) throw new Error('AI response failed')

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()

      while (reader) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value)
        const lines = chunk.split('\n')
        for (const line of lines) {
          if (line.startsWith('data: ') && !line.includes('[DONE]')) {
            dispatch(updateStreamingMessage(line.slice(6)))
          }
        }
      }

      dispatch(finalizeStreamingMessage({ sessionId: activeSessionId }))
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        toast.error('AI response failed. Please try again.')
        dispatch(finalizeStreamingMessage({ sessionId: activeSessionId }))
      }
    } finally {
      dispatch(setLoading(false))
    }
  }, [input, activeSessionId, activeSession, language, dispatch])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const copyMessage = (text: string) => {
    navigator.clipboard.writeText(text)
    toast.success('Copied to clipboard')
  }

  return (
    <div className="flex h-[calc(100vh-64px)] bg-gray-50 dark:bg-gray-950">
      {/* Sessions sidebar */}
      <div className="w-64 flex-shrink-0 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col">
        <div className="p-3 border-b border-gray-200 dark:border-gray-800">
          <button onClick={handleNewChat} className="w-full btn-primary text-sm py-2 gap-2">
            <Plus className="w-4 h-4" /> New Conversation
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {sessions.map(session => (
            <div
              key={session.id}
              onClick={() => dispatch({ type: 'chat/setActiveSession', payload: session.id })}
              className={`group flex items-center gap-2 p-3 rounded-lg cursor-pointer transition-colors ${session.id === activeSessionId
                ? 'bg-primary-50 dark:bg-primary-950 text-primary-700 dark:text-primary-300'
                : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'}`}
            >
              <MessageSquare className="w-4 h-4 flex-shrink-0" />
              <p className="text-xs flex-1 truncate">{session.title}</p>
              <button
                onClick={(e) => { e.stopPropagation(); dispatch(deleteSession(session.id)) }}
                className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-red-500 transition-all"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Main chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="px-6 py-3 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-saffron-500 flex items-center justify-center flex-shrink-0">
            <Scale className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900 dark:text-white">NyayaMitra AI</p>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
              <p className="text-xs text-gray-500">GPT-4o powered · Indian Law Expert</p>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="badge-primary text-xs">RAG Enabled</span>
            <span className="badge bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 text-xs">Citations</span>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {!activeSession?.messages.length ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-saffron-500 flex items-center justify-center mb-4 shadow-lg">
                <Scale className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-xl font-heading font-bold text-gray-900 dark:text-white">NyayaMitra AI</h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 max-w-md">
                Your AI-powered Indian Legal Assistant. Ask about Constitution, IPC/BNS, court procedures, or get help drafting legal documents.
              </p>
              <div className="mt-6 grid grid-cols-2 gap-2 w-full max-w-2xl">
                {SUGGESTED_QUERIES.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => handleSend(q.text)}
                    className="text-left p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800
                      hover:border-primary-300 dark:hover:border-primary-700 hover:bg-primary-50 dark:hover:bg-primary-950
                      transition-all duration-150 group"
                  >
                    <span className="badge-primary text-[10px] mb-1.5">{q.category}</span>
                    <p className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-primary-700 dark:group-hover:text-primary-300">{q.text}</p>
                  </button>
                ))}
              </div>
            </motion.div>
          ) : (
            <>
              <AnimatePresence>
                {activeSession.messages.map(message => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''}`}
                  >
                    {/* Avatar */}
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-1
                      ${message.role === 'user'
                        ? 'bg-primary-100 dark:bg-primary-900'
                        : 'bg-gradient-to-br from-primary-500 to-saffron-500'}`}>
                      {message.role === 'user'
                        ? <span className="text-xs text-primary-700 dark:text-primary-300 font-bold">U</span>
                        : <Scale className="w-3.5 h-3.5 text-white" />
                      }
                    </div>

                    {/* Message bubble */}
                    <div className={`flex-1 max-w-[80%] ${message.role === 'user' ? 'flex flex-col items-end' : ''}`}>
                      <div className={message.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}>
                        {message.role === 'user' ? (
                          <p className="text-sm">{message.content}</p>
                        ) : (
                          <div className="prose-legal prose dark:prose-invert prose-sm max-w-none">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown>
                          </div>
                        )}
                      </div>

                      {/* Citations */}
                      {message.citations && message.citations.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {message.citations.slice(0, 3).map((c, i) => (
                            <span key={i} className="badge-primary text-[10px] cursor-pointer hover:bg-primary-200">
                              📖 {c.title}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Confidence + Actions */}
                      {message.role === 'assistant' && (
                        <div className="mt-1.5 flex items-center gap-3">
                          {message.confidenceScore && (
                            <span className="text-[10px] text-gray-400 dark:text-gray-500">
                              Confidence: {Math.round(message.confidenceScore * 100)}%
                            </span>
                          )}
                          <button onClick={() => copyMessage(message.content)} className="text-gray-400 hover:text-gray-600 transition-colors p-0.5">
                            <Copy className="w-3 h-3" />
                          </button>
                          <button className="text-gray-400 hover:text-green-500 transition-colors p-0.5">
                            <ThumbsUp className="w-3 h-3" />
                          </button>
                          <button className="text-gray-400 hover:text-red-500 transition-colors p-0.5">
                            <ThumbsDown className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Streaming message */}
              {isStreaming && streamingContent && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-500 to-saffron-500 flex items-center justify-center flex-shrink-0 mt-1">
                    <Scale className="w-3.5 h-3.5 text-white" />
                  </div>
                  <div className="chat-bubble-ai max-w-[80%]">
                    <div className="prose-legal prose dark:prose-invert prose-sm max-w-none">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>{streamingContent}</ReactMarkdown>
                    </div>
                    <span className="inline-block w-1.5 h-4 bg-primary-500 ml-0.5 animate-pulse rounded-sm" />
                  </div>
                </motion.div>
              )}

              {/* Typing indicator */}
              {isStreaming && !streamingContent && (
                <div className="flex gap-3">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-500 to-saffron-500 flex items-center justify-center flex-shrink-0">
                    <Scale className="w-3.5 h-3.5 text-white" />
                  </div>
                  <div className="chat-bubble-ai">
                    <div className="typing-indicator flex items-center gap-1 py-0.5">
                      <span /><span /><span />
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <div className="px-6 py-4 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800">
          <div className="flex items-end gap-2 bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-3 focus-within:ring-2 focus-within:ring-primary-500 focus-within:border-transparent transition-all">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about Indian law, Constitution, IPC/BNS, court procedures, or request legal drafts... (Press Enter to send, Shift+Enter for new line)"
              rows={1}
              className="flex-1 bg-transparent text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500
                resize-none focus:outline-none max-h-40 min-h-[24px]"
              style={{ height: 'auto' }}
              onInput={e => {
                const target = e.target as HTMLTextAreaElement
                target.style.height = 'auto'
                target.style.height = `${Math.min(target.scrollHeight, 160)}px`
              }}
            />
            <div className="flex items-center gap-1 flex-shrink-0">
              <button
                onClick={() => setIsListening(!isListening)}
                className={`p-2 rounded-xl transition-colors ${isListening ? 'bg-red-100 text-red-600 dark:bg-red-950' : 'text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                aria-label="Voice input"
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              <button
                onClick={() => handleSend()}
                disabled={!input.trim() || isStreaming}
                className="p-2 rounded-xl bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                aria-label="Send message"
              >
                {isStreaming ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-2 text-center">
            NyayaMitra AI can make mistakes. For critical legal matters, consult a qualified advocate.
            <span className="mx-1">·</span>
            <span className="text-primary-500">Powered by GPT-4o with RAG on Indian law database</span>
          </p>
        </div>
      </div>
    </div>
  )
}
