import { createContext, useContext, useState, useRef, useCallback } from 'react'
import { conversationsApi, messagesApi } from '../api/client.js'
import { useSSE } from '../hooks/useSSE.js'
import { useAuth } from './AuthContext.jsx'
import { useGuestSession } from '../hooks/useGuestSession.js'
import './ChatContext.css'

const ChatContext = createContext(null)

export function ChatProvider({ children, isGuest = false }) {
  const { user } = useAuth()
  const { incrementGuest, isGuestLimitReached } = useGuestSession()
  const [conversations, setConversations] = useState([])
  const [activeConversation, setActiveConversation] = useState(null)
  const [messages, setMessages] = useState([])
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState(null)
  const [showGuestLimit, setShowGuestLimit] = useState(false)
  const abortRef = useRef(null)
  const { startSSE } = useSSE()

  const loadConversations = useCallback(async (page = 1) => {
    try {
      const res = await conversationsApi.list(page)
      setConversations(prev => page === 1 ? res.data.conversations : [...prev, ...res.data.conversations])
      return res.data
    } catch (e) { setError(e.message) }
  }, [])

  const selectConversation = useCallback(async (conv) => {
    setActiveConversation(conv)
    try {
      const res = await messagesApi.list(conv.id)
      setMessages(res.data.messages.reverse())
    } catch (e) { setError(e.message) }
  }, [])

  const createConversation = useCallback(async () => {
    try {
      const res = await conversationsApi.create()
      const conv = res.data
      setConversations(prev => [conv, ...prev])
      setActiveConversation(conv)
      setMessages([])
      return conv
    } catch (e) { setError(e.message) }
  }, [])

  const renameConversation = useCallback(async (id, title) => {
    try {
      const res = await conversationsApi.rename(id, title)
      setConversations(prev => prev.map(c => c.id === id ? res.data : c))
    } catch (e) { setError(e.message) }
  }, [])

  const deleteConversation = useCallback(async (id) => {
    try {
      await conversationsApi.delete(id)
      setConversations(prev => prev.filter(c => c.id !== id))
      if (activeConversation?.id === id) { setActiveConversation(null); setMessages([]) }
    } catch (e) { setError(e.message) }
  }, [activeConversation])

  const sendMessage = useCallback(async (content) => {
    if (isStreaming) return

    // Guest mode flow
    if (isGuest) {
      if (isGuestLimitReached()) {
        setShowGuestLimit(true)
        return
      }
      incrementGuest()

      const userMsg = { id: Date.now(), role: 'user', content, createdAt: new Date() }
      const streamingMsg = { id: 'streaming', role: 'assistant', content: '', isStreaming: true }
      setMessages(prev => [...prev, userMsg, streamingMsg])
      setIsStreaming(true)
      setError(null)

      // Call guest SSE endpoint with conversation history for context
      const guestHistory = messages
        .filter(m => !m.isStreaming && !m.isError)
        .map(m => ({ role: m.role, content: m.content }))

      const abort = startSSE(
        '/api/guest/chat',
        { content, history: guestHistory },
        (token) => setMessages(prev => {
          const last = prev[prev.length - 1]
          if (last && last.role === 'assistant' && last.isInterrupted) {
            return prev.map((m, i) => i === prev.length - 1
              ? { ...m, content: m.content + token, isInterrupted: false, isStreaming: true }
              : m)
          }
          return prev.map(m => m.id === 'streaming' ? { ...m, content: m.content + token } : m)
        }),
        (messageId) => {
          setMessages(prev => prev.map(m => m.id === 'streaming' ? { ...m, id: messageId, isStreaming: false } : m))
          setIsStreaming(false)
        },
        (errMsg) => {
          setMessages(prev => prev.map(m => m.id === 'streaming' ? { ...m, isStreaming: false, isError: true, content: errMsg } : m))
          setIsStreaming(false)
          setError(errMsg)
        },
        (imageContent) => {
          // Replace entire streaming message with the final image content
          setMessages(prev => prev.map(m => m.id === 'streaming' ? { ...m, content: imageContent } : m))
        }
      )
      abortRef.current = abort
      return
    }

    // Authenticated flow — auto-create a conversation if none is active
    let conv = activeConversation
    if (!conv) {
      try {
        const res = await conversationsApi.create()
        conv = res.data
        setConversations(prev => [conv, ...prev])
        setActiveConversation(conv)
        setMessages([])
      } catch (e) { setError(e.message); return }
    }
    const userMsg = { id: Date.now(), role: 'user', content, createdAt: new Date() }
    const streamingMsg = { id: 'streaming', role: 'assistant', content: '', isStreaming: true }
    setMessages(prev => [...prev, userMsg, streamingMsg])
    setIsStreaming(true)
    setError(null)

    const abort = startSSE(
      `/api/conversations/${conv.id}/messages`,
      { content },
      (token) => setMessages(prev => {
        // If there's an interrupted assistant message at the end, resume it
        const last = prev[prev.length - 1]
        if (last && last.role === 'assistant' && last.isInterrupted) {
          return prev.map((m, i) => i === prev.length - 1
            ? { ...m, content: m.content + token, isInterrupted: false, isStreaming: true }
            : m)
        }
        return prev.map(m => m.id === 'streaming' ? { ...m, content: m.content + token } : m)
      }),
      (messageId) => {
        setMessages(prev => prev.map(m => m.id === 'streaming' ? { ...m, id: messageId, isStreaming: false } : m))
        setIsStreaming(false)
        setConversations(prev => prev.map(c => c.id === conv.id ? { ...c, updated_at: new Date().toISOString() } : c))
      },
      (errMsg) => {
        setMessages(prev => prev.map(m => m.id === 'streaming' ? { ...m, isStreaming: false, isError: true, content: errMsg } : m))
        setIsStreaming(false)
        setError(errMsg)
      },
      (imageContent) => {
        setMessages(prev => prev.map(m => m.id === 'streaming' ? { ...m, content: imageContent } : m))
      },
      (conversationId, title) => {
        setConversations(prev => prev.map(c => c.id === conversationId ? { ...c, title } : c))
        setActiveConversation(prev => prev?.id === conversationId ? { ...prev, title } : prev)
      },
      () => {
        // Resume: un-interrupt the last assistant message, keep streaming
        setIsStreaming(true)
        setMessages(prev => {
          const last = prev[prev.length - 1]
          if (last && last.role === 'assistant') {
            return prev.map((m, i) => i === prev.length - 1
              ? { ...m, isInterrupted: false, isStreaming: true, id: 'streaming' }
              : m)
          }
          return prev
        })
      }
    )
    abortRef.current = abort
  }, [activeConversation, isStreaming, isGuest, isGuestLimitReached, incrementGuest, startSSE])

  const stopStreaming = useCallback(() => {
    if (abortRef.current) { abortRef.current(); abortRef.current = null }
    setIsStreaming(false)
    setMessages(prev => prev.map(m => m.isStreaming ? { ...m, isStreaming: false, isInterrupted: true } : m))
  }, [])

  const regenerate = useCallback(async () => {
    const lastUser = [...messages].reverse().find(m => m.role === 'user')
    if (!lastUser || isStreaming) return
    setMessages(prev => prev.filter(m => !(m.role === 'assistant' && m === prev[prev.length - 1])))
    await sendMessage(lastUser.content)
  }, [messages, isStreaming, sendMessage])

  return (
    <ChatContext.Provider value={{
      conversations, activeConversation, messages, isStreaming, error,
      loadConversations, selectConversation, createConversation,
      renameConversation, deleteConversation, sendMessage, stopStreaming, regenerate,
      showGuestLimit, setShowGuestLimit, setMessages
    }}>
      {children}
      {showGuestLimit && (
        <div className="guest-limit-modal" role="dialog" aria-modal="true" aria-label="Guest limit reached">
          <div className="guest-limit-modal__content">
            <h3>You&apos;ve reached the guest limit</h3>
            <p>Sign up for free to continue chatting with unlimited messages.</p>
            <div className="guest-limit-modal__actions">
              <a href="/register" className="guest-limit-modal__btn guest-limit-modal__btn--primary">Create Account</a>
              <a href="/login" className="guest-limit-modal__btn">Sign In</a>
            </div>
            <button className="guest-limit-modal__close" aria-label="Close" onClick={() => setShowGuestLimit(false)}>✕</button>
          </div>
        </div>
      )}
    </ChatContext.Provider>
  )
}

export const useChat = () => useContext(ChatContext)
