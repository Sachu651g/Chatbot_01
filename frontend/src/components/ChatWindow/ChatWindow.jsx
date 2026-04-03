import { useEffect, useRef, useState, useCallback } from 'react'
import { useChat } from '../../context/ChatContext.jsx'
import { messagesApi } from '../../api/client.js'
import MessageBubble from '../MessageBubble/MessageBubble.jsx'
import TypingIndicator from './TypingIndicator.jsx'
import './ChatWindow.css'

const QUICK_ACTIONS = [
  { icon: '💻', label: 'Write Code', prompt: 'Help me write code for' },
  { icon: '🐛', label: 'Debug', prompt: 'Debug this code and explain the issue:' },
  { icon: '📝', label: 'Summarize', prompt: 'Summarize the following text:' },
  { icon: '🔍', label: 'Research', prompt: 'Research and explain the topic:' },
  { icon: '📊', label: 'Analyze Data', prompt: 'Analyze this data and give insights:' },
  { icon: '✍️', label: 'Write Content', prompt: 'Write a professional piece about:' },
  { icon: '🧮', label: 'Solve Math', prompt: 'Solve this math problem step by step:' },
  { icon: '🌐', label: 'Translate', prompt: 'Translate the following to English:' },
  { icon: '💡', label: 'Brainstorm', prompt: 'Brainstorm creative ideas for:' },
  { icon: '📋', label: 'Make a Plan', prompt: 'Create a detailed plan for:' },
  { icon: '🔒', label: 'Security Review', prompt: 'Review this code for security vulnerabilities:' },
  { icon: '📖', label: 'Explain', prompt: 'Explain this concept in simple terms:' },
]

export default function ChatWindow() {
  const { messages, isStreaming, sendMessage, activeConversation, setMessages } = useChat()
  const messagesEndRef = useRef(null)
  const containerRef = useRef(null)
  const [loadingOlder, setLoadingOlder] = useState(false)
  const [olderPage, setOlderPage] = useState(2)
  const [hasOlderMessages, setHasOlderMessages] = useState(false)

  useEffect(() => {
    // Reset pagination when conversation changes
    setOlderPage(2)
    setHasOlderMessages(false)
  }, [activeConversation?.id])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])

  const handleScroll = useCallback(async () => {
    if (!containerRef.current || !activeConversation) return
    if (containerRef.current.scrollTop === 0 && hasOlderMessages && !loadingOlder) {
      setLoadingOlder(true)
      try {
        const res = await messagesApi.list(activeConversation.id, olderPage)
        const older = res.data.messages.reverse()
        if (older.length > 0) {
          const prevScrollHeight = containerRef.current.scrollHeight
          setMessages(prev => [...older, ...prev])
          // Restore scroll position so user doesn't jump
          requestAnimationFrame(() => {
            if (containerRef.current) {
              containerRef.current.scrollTop = containerRef.current.scrollHeight - prevScrollHeight
            }
          })
          setOlderPage(p => p + 1)
          setHasOlderMessages(res.data.hasMore)
        } else {
          setHasOlderMessages(false)
        }
      } catch (_) {}
      setLoadingOlder(false)
    }
  }, [activeConversation, hasOlderMessages, loadingOlder, olderPage, setMessages])

  const lastAssistantMsg = [...messages].reverse().find(m => m.role === 'assistant' && !m.isStreaming)

  return (
    <div className="chat-window" ref={containerRef} onScroll={handleScroll}>
      {messages.length === 0 ? (
        <div className="chat-window__welcome">
          <div className="welcome-particles">
            {[...Array(8)].map((_, i) => <div key={i} className={'particle particle--' + (i + 1)} />)}
          </div>

          <div className="welcome-hero">
            <div className="welcome-dragon-wrap">
              <div className="welcome-j-logo">J</div>
              <div className="welcome-dragon-ring" />
              <div className="welcome-dragon-ring welcome-dragon-ring--2" />
            </div>
            <div className="welcome-text">
              <h2 className="welcome-title">
                <span className="welcome-title-hi">Hello, I am</span>
                <span className="welcome-title-name">JARVA</span>
              </h2>
              <p className="welcome-sub">Your AI assistant — code, research, analysis, writing and beyond.</p>
            </div>
          </div>

          <div className="welcome-badges">
            {['⚡ Fast', '🧠 Smart', '🔒 Secure', '🌐 Multilingual', '💻 Code Expert', '🔥 Powered by Gemini'].map(b => (
              <span key={b} className="welcome-badge">{b}</span>
            ))}
          </div>

          <div className="welcome-actions-label">What can I help you with?</div>
          <div className="chat-window__quick-grid">
            {QUICK_ACTIONS.map(action => (
              <button
                key={action.label}
                className="quick-action-card"
                onClick={() => sendMessage(action.prompt)}
              >
                <span className="quick-action-icon">{action.icon}</span>
                <span className="quick-action-label">{action.label}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="chat-window__messages">
          {loadingOlder && (
            <div className="chat-window__loading-older">Loading older messages...</div>
          )}
          {messages.map((msg, i) => (
            <MessageBubble key={msg.id ?? i} message={msg} isLast={i === messages.length - 1} />
          ))}
          {isStreaming && <TypingIndicator />}
          <div ref={messagesEndRef} />
        </div>
      )}

      <div aria-live="polite" className="sr-only">{lastAssistantMsg?.content ?? ''}</div>
    </div>
  )
}
