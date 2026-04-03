import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { ChatProvider, useChat } from '../context/ChatContext.jsx'
import Sidebar from '../components/Sidebar/Sidebar.jsx'
import ChatWindow from '../components/ChatWindow/ChatWindow.jsx'
import InputBar from '../components/InputBar/InputBar.jsx'
import './ChatPage.css'

function NetworkErrorBanner() {
  const { error } = useChat()
  const [dismissed, setDismissed] = useState(false)
  useEffect(() => { if (error) setDismissed(false) }, [error])
  if (!error || dismissed) return null
  return (
    <div className="network-error-banner" role="alert" aria-live="assertive">
      <span>⚠ {error}</span>
      <button className="network-error-banner__dismiss" aria-label="Dismiss error" onClick={() => setDismissed(true)}>✕</button>
    </div>
  )
}

function ChatHeader() {
  const { activeConversation, createConversation, messages, stopStreaming, isStreaming } = useChat()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const isGuest = searchParams.get('guest') === 'true'

  const handleExportPdf = () => {
    if (!messages?.length) return
    const title = activeConversation?.title || 'Jarva Chat'
    const date = new Date().toLocaleString()

    const rows = messages
      .filter(m => !m.isStreaming && !m.isError)
      .map(m => {
        const who = m.role === 'assistant' ? 'Jarva' : 'You'
        const cls = m.role === 'assistant' ? 'assistant' : 'user'
        // Escape HTML and preserve newlines
        const text = m.content
          .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
          .replace(/\n/g, '<br>')
        return `<div class="msg ${cls}"><span class="who">${who}</span><div class="text">${text}</div></div>`
      }).join('')

    const html = `<!DOCTYPE html><html><head><meta charset="utf-8">
<title>${title}</title>
<style>
  body { font-family: 'Segoe UI', sans-serif; background: #fff; color: #111; margin: 0; padding: 24px; }
  h1 { font-size: 1.4rem; color: #00aa55; margin-bottom: 4px; }
  .meta { font-size: 0.8rem; color: #888; margin-bottom: 24px; }
  .msg { margin-bottom: 18px; padding: 12px 16px; border-radius: 8px; max-width: 85%; }
  .msg.user { background: #e8f5ee; margin-left: auto; border-bottom-right-radius: 2px; }
  .msg.assistant { background: #f4f4f4; border-bottom-left-radius: 2px; }
  .who { display: block; font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 6px; }
  .msg.user .who { color: #e07800; }
  .msg.assistant .who { color: #00aa55; }
  .text { font-size: 0.9rem; line-height: 1.6; word-break: break-word; }
  @media print { body { padding: 0; } }
</style></head><body>
<h1>${title}</h1>
<div class="meta">Exported from Jarva AI · ${date}</div>
${rows}
<script>window.onload = () => { window.print(); window.onafterprint = () => window.close(); }<\/script>
</body></html>`

    const win = window.open('', '_blank', 'width=800,height=900')
    win.document.write(html)
    win.document.close()
  }

  return (
    <header className="chat-header">
      <div className="chat-header__left">
        <div className="chat-header__brand">
          <div className="chat-header__brand-icon">J</div>
          <span className="chat-header__brand-name">JARVA</span>
        </div>
        {activeConversation && (
          <span className="chat-header__conv-title">{activeConversation.title || 'New Chat'}</span>
        )}
      </div>

      <div className="chat-header__actions">
        {isStreaming && (
          <button className="header-btn header-btn--danger" onClick={stopStreaming} title="Stop generating">
            ■ Stop
          </button>
        )}
        <button className="header-btn" onClick={createConversation} title="New chat">
          ＋ New
        </button>
        <button className="header-btn" onClick={handleExportPdf} disabled={!messages?.length} title="Export chat as PDF">
          📄 Export PDF
        </button>
        {isGuest && (
          <button className="header-btn header-btn--accent" onClick={() => navigate('/register')} title="Create account">
            🚀 Sign Up Free
          </button>
        )}
      </div>
    </header>
  )
}

function ChatLayout() {
  return (
    <div className="chat-page">
      <Sidebar />
      <main className="chat-main">
        <ChatHeader />
        <NetworkErrorBanner />
        <ChatWindow />
        <InputBar />
      </main>
    </div>
  )
}

export default function ChatPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const isGuest = searchParams.get('guest') === 'true'

  useEffect(() => {
    if (!user && !isGuest) navigate('/login')
  }, [user, isGuest, navigate])

  return (
    <ChatProvider isGuest={isGuest}>
      <ChatLayout />
    </ChatProvider>
  )
}
