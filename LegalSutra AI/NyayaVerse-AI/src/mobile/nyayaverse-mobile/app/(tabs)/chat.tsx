import { useState, useRef, useEffect, useCallback } from 'react'
import {
  View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet,
  KeyboardAvoidingView, Platform, ActivityIndicator, Pressable, Share
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { LinearGradient } from 'expo-linear-gradient'
import * as Speech from 'expo-speech'
import * as Haptics from 'expo-haptics'
import Markdown from 'react-native-markdown-display'

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  citations?: { title: string; source: string }[]
  confidence?: number
}

const QUICK_PROMPTS = [
  'Explain Article 21', 'Bail conditions BNSS', 'FIR filing steps', 'Section 302 IPC',
]

export default function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const listRef = useRef<FlatList>(null)
  const token = '' // Get from secure storage in production

  const scrollToBottom = () => listRef.current?.scrollToEnd({ animated: true })

  useEffect(() => {
    if (messages.length) setTimeout(scrollToBottom, 100)
  }, [messages])

  const sendMessage = useCallback(async (text?: string) => {
    const query = text || input.trim()
    if (!query || isLoading) return

    setInput('')
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: query, timestamp: new Date() }
    setMessages(prev => [...prev, userMsg])
    setIsLoading(true)

    try {
      const response = await fetch(`${API_URL}/api/v1/chat/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          query,
          language: 'en',
          history: messages.slice(-6).map(m => ({ role: m.role, content: m.content })),
        }),
      })

      if (!response.ok) throw new Error('Request failed')
      const data = await response.json()

      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.content,
        timestamp: new Date(),
        citations: data.citations,
        confidence: data.confidenceScore,
      }
      setMessages(prev => [...prev, assistantMsg])
    } catch {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Sorry, I could not connect to the AI service. Please check your internet connection.',
        timestamp: new Date(),
      }])
    } finally {
      setIsLoading(false)
    }
  }, [input, isLoading, messages, token])

  const speakMessage = async (text: string) => {
    if (isSpeaking) { Speech.stop(); setIsSpeaking(false); return }
    setIsSpeaking(true)
    await Speech.speak(text, {
      language: 'en-IN',
      pitch: 1.0,
      rate: 0.9,
      onDone: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    })
  }

  const shareMessage = (content: string) => {
    Share.share({ message: content, title: 'NyayaVerse AI Legal Response' })
  }

  const renderMessage = ({ item }: { item: Message }) => (
    <View style={[styles.messageRow, item.role === 'user' && styles.userRow]}>
      {item.role === 'assistant' && (
        <View style={styles.avatarAI}>
          <Ionicons name="scale" size={14} color="#fff" />
        </View>
      )}
      <View style={[styles.bubble, item.role === 'user' ? styles.userBubble : styles.aiBubble, { maxWidth: '82%' }]}>
        {item.role === 'user' ? (
          <Text style={styles.userText}>{item.content}</Text>
        ) : (
          <>
            <Markdown style={markdownStyles}>{item.content}</Markdown>
            {item.citations && item.citations.length > 0 && (
              <View style={styles.citationsContainer}>
                {item.citations.slice(0, 2).map((c, i) => (
                  <View key={i} style={styles.citationBadge}>
                    <Text style={styles.citationText}>📖 {c.title}</Text>
                  </View>
                ))}
              </View>
            )}
            <View style={styles.messageActions}>
              {item.confidence && (
                <Text style={styles.confidence}>{Math.round(item.confidence * 100)}% confidence</Text>
              )}
              <TouchableOpacity onPress={() => speakMessage(item.content)} style={styles.actionBtn}>
                <Ionicons name={isSpeaking ? 'stop' : 'volume-medium-outline'} size={14} color="#6b7280" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => shareMessage(item.content)} style={styles.actionBtn}>
                <Ionicons name="share-outline" size={14} color="#6b7280" />
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>
    </View>
  )

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient colors={['#312e81', '#4f46e5']} style={styles.header}>
        <View style={styles.headerAvatar}>
          <Ionicons name="scale" size={18} color="#fff" />
        </View>
        <View>
          <Text style={styles.headerTitle}>NyayaMitra AI</Text>
          <View style={styles.headerStatus}>
            <View style={styles.onlineDot} />
            <Text style={styles.headerSubtitle}>GPT-4o · Indian Law Expert</Text>
          </View>
        </View>
      </LinearGradient>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        {/* Messages */}
        <FlatList
          ref={listRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={item => item.id}
          contentContainerStyle={[styles.messageList, messages.length === 0 && styles.emptyList]}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Ionicons name="scale" size={32} color="#fff" />
              </View>
              <Text style={styles.emptyTitle}>NyayaMitra AI</Text>
              <Text style={styles.emptySubtitle}>Ask about Indian law, Constitution, court procedures, or request legal drafts</Text>
              <View style={styles.quickPromptsGrid}>
                {QUICK_PROMPTS.map(p => (
                  <Pressable key={p} onPress={() => sendMessage(p)} style={styles.quickPrompt}>
                    <Text style={styles.quickPromptText}>{p}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          }
          ListFooterComponent={isLoading ? (
            <View style={[styles.messageRow]}>
              <View style={styles.avatarAI}><Ionicons name="scale" size={14} color="#fff" /></View>
              <View style={[styles.bubble, styles.aiBubble, styles.typingBubble]}>
                <ActivityIndicator size="small" color="#4f46e5" />
                <Text style={styles.typingText}>Thinking...</Text>
              </View>
            </View>
          ) : null}
        />

        {/* Input */}
        <View style={styles.inputContainer}>
          <View style={styles.inputRow}>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Ask about Indian law..."
              placeholderTextColor="#9ca3af"
              style={styles.textInput}
              multiline
              maxLength={2000}
              returnKeyType="send"
              onSubmitEditing={() => sendMessage()}
            />
            <TouchableOpacity
              onPress={() => sendMessage()}
              disabled={!input.trim() || isLoading}
              style={[styles.sendButton, (!input.trim() || isLoading) && styles.sendButtonDisabled]}
            >
              <Ionicons name="send" size={18} color="#fff" />
            </TouchableOpacity>
          </View>
          <Text style={styles.disclaimer}>NyayaMitra may make mistakes · Consult a qualified advocate for critical matters</Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const markdownStyles = {
  body: { fontSize: 13, lineHeight: 20, color: '#374151' },
  heading1: { fontSize: 15, fontWeight: '700', color: '#111827', marginBottom: 4 },
  heading2: { fontSize: 14, fontWeight: '600', color: '#111827' },
  strong: { fontWeight: '600', color: '#111827' },
  code_block: { backgroundColor: '#f3f4f6', padding: 8, borderRadius: 6, fontSize: 11 },
  blockquote: { borderLeftColor: '#4f46e5', borderLeftWidth: 3, paddingLeft: 8, color: '#6b7280' },
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  flex: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 12 },
  headerAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 15, fontWeight: '700', color: '#fff' },
  headerStatus: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 1 },
  onlineDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#4ade80' },
  headerSubtitle: { fontSize: 11, color: 'rgba(255,255,255,0.7)' },
  messageList: { padding: 12, gap: 12, flexGrow: 1 },
  emptyList: { flex: 1, justifyContent: 'center' },
  messageRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-end' },
  userRow: { flexDirection: 'row-reverse' },
  avatarAI: { width: 28, height: 28, borderRadius: 14, background: 'linear-gradient(135deg, #4f46e5, #f97316)', backgroundColor: '#4f46e5', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  bubble: { padding: 12, borderRadius: 18 },
  userBubble: { backgroundColor: '#4f46e5', borderBottomRightRadius: 4 },
  aiBubble: { backgroundColor: '#fff', borderBottomLeftRadius: 4, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  userText: { color: '#fff', fontSize: 14, lineHeight: 20 },
  citationsContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 6 },
  citationBadge: { paddingHorizontal: 6, paddingVertical: 2, backgroundColor: '#eef2ff', borderRadius: 10 },
  citationText: { fontSize: 10, color: '#4f46e5' },
  messageActions: { flexDirection: 'row', alignItems: 'center', marginTop: 6, gap: 8 },
  confidence: { fontSize: 10, color: '#9ca3af', flex: 1 },
  actionBtn: { padding: 2 },
  typingBubble: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10 },
  typingText: { fontSize: 12, color: '#6b7280' },
  emptyState: { alignItems: 'center', paddingHorizontal: 20 },
  emptyIcon: { width: 64, height: 64, borderRadius: 20, backgroundColor: '#4f46e5', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  emptyTitle: { fontSize: 20, fontWeight: '700', color: '#111827', marginBottom: 8 },
  emptySubtitle: { fontSize: 13, color: '#6b7280', textAlign: 'center', marginBottom: 20, lineHeight: 20 },
  quickPromptsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  quickPrompt: { paddingHorizontal: 14, paddingVertical: 8, backgroundColor: '#fff', borderRadius: 20, borderWidth: 1, borderColor: '#e5e7eb' },
  quickPromptText: { fontSize: 12, color: '#4f46e5', fontWeight: '500' },
  inputContainer: { backgroundColor: '#fff', borderTopWidth: 0.5, borderTopColor: '#e5e7eb', padding: 12, paddingBottom: Platform.OS === 'ios' ? 4 : 12 },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8, backgroundColor: '#f3f4f6', borderRadius: 24, paddingHorizontal: 16, paddingVertical: 8 },
  textInput: { flex: 1, fontSize: 14, color: '#111827', maxHeight: 120, minHeight: 24 },
  sendButton: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#4f46e5', alignItems: 'center', justifyContent: 'center' },
  sendButtonDisabled: { backgroundColor: '#c4b5fd' },
  disclaimer: { fontSize: 10, color: '#9ca3af', textAlign: 'center', marginTop: 6 },
})
