import { useEffect, useState } from 'react'
import { useChat } from '../../context/ChatContext.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import ConversationItem from './ConversationItem.jsx'
import './Sidebar.css'

function getStoredTheme() {
  return localStorage.getItem('jarva_theme') || 'dark'
}

export default function Sidebar() {
  const { conversations, activeConversation, loadConversations, createConversation } = useChat()
  const { user, logout } = useAuth()
  const [hasMore, setHasMore] = useState(false)
  const [page, setPage] = useState(1)
  const [isOpen, setIsOpen] = useState(false)
  const [theme, setTheme] = useState(getStoredTheme)
  const [search, setSearch] = useState('')

  useEffect(() => {
    loadConversations(1).then((data) => {
      if (data) setHasMore(data.hasMore ?? false)
    })
  }, [loadConversations])

  // Apply stored theme on mount
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [])

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    document.documentElement.setAttribute('data-theme', next)
    localStorage.setItem('jarva_theme', next)
  }

  const handleLoadMore = async () => {
    const nextPage = page + 1
    const data = await loadConversations(nextPage)
    if (data) {
      setHasMore(data.hasMore ?? false)
      setPage(nextPage)
    }
  }

  const filtered = search.trim()
    ? conversations.filter(c => (c.title || '').toLowerCase().includes(search.toLowerCase()))
    : conversations

  return (
    <>
      <button
        className="sidebar-hamburger"
        aria-label="Toggle sidebar"
        onClick={() => setIsOpen(o => !o)}
      >
        <span className="hamburger-line" />
        <span className="hamburger-line" />
        <span className="hamburger-line" />
      </button>

      {isOpen && <div className="sidebar-overlay" onClick={() => setIsOpen(false)} />}

      <aside className={`sidebar${isOpen ? ' sidebar--open' : ''}`} aria-label="Conversations sidebar">
        <div className="sidebar__header">
          <div className="sidebar__brand">
            <div className="sidebar__brand-icon">J</div>
            <div className="sidebar__brand-text">
              <span className="sidebar__brand-name">JARVA</span>
              <span className="sidebar__brand-tagline">AI Assistant</span>
            </div>
          </div>
          <button
            className="sidebar__theme-btn"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            onClick={toggleTheme}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>

        <button
          className="sidebar__new-btn"
          aria-label="Start new conversation"
          onClick={() => { createConversation(); setIsOpen(false) }}
        >
          <span className="sidebar__new-icon">＋</span>
          New Chat
        </button>

        <div className="sidebar__search">
          <span className="sidebar__search-icon">🔍</span>
          <input
            className="sidebar__search-input"
            placeholder="Search conversations..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            aria-label="Search conversations"
          />
          {search && (
            <button className="sidebar__search-clear" onClick={() => setSearch('')} aria-label="Clear search">✕</button>
          )}
        </div>

        {conversations.length > 0 && (
          <div className="sidebar__section-label">Recent</div>
        )}

        <div className="sidebar__list">
          {filtered.length === 0 && search ? (
            <div className="sidebar__empty">No conversations match "{search}"</div>
          ) : filtered.length === 0 ? (
            <div className="sidebar__empty">No conversations yet</div>
          ) : (
            filtered.map(conv => (
              <ConversationItem
                key={conv.id}
                conversation={conv}
                isActive={activeConversation?.id === conv.id}
                onSelect={() => setIsOpen(false)}
              />
            ))
          )}
        </div>

        {hasMore && !search && (
          <button className="sidebar__load-more" onClick={handleLoadMore}>
            Load more
          </button>
        )}

        <div className="sidebar__bottom">
          <div className="sidebar__bottom-divider" />
          {user?.email && (
            <div className="sidebar__user">
              <div className="sidebar__user-avatar">{user.email[0].toUpperCase()}</div>
              <span className="sidebar__user-email">{user.email}</span>
            </div>
          )}
          {user && (
            <button className="sidebar__bottom-btn" onClick={logout}>
              <span>⎋</span> Sign Out
            </button>
          )}
        </div>
      </aside>
    </>
  )
}
