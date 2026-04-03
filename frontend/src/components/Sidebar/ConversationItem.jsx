import { useState } from 'react'
import { useChat } from '../../context/ChatContext.jsx'

export default function ConversationItem({ conversation, isActive, onSelect }) {
  const { selectConversation, renameConversation, deleteConversation } = useChat()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(conversation.title || 'Untitled')

  const startEdit = () => {
    setDraft(conversation.title || 'Untitled')
    setEditing(true)
  }

  const saveEdit = () => {
    const trimmed = draft.trim()
    if (trimmed && trimmed !== conversation.title) {
      renameConversation(conversation.id, trimmed)
    }
    setEditing(false)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') { e.preventDefault(); saveEdit() }
    if (e.key === 'Escape') { setEditing(false) }
  }

  const handleDelete = (e) => {
    e.stopPropagation()
    if (window.confirm(`Delete "${conversation.title || 'Untitled'}"?`)) {
      deleteConversation(conversation.id)
    }
  }

  return (
    <div
      className={`conv-item${isActive ? ' conv-item--active' : ''}`}
      onClick={() => { if (!editing) { selectConversation(conversation); onSelect?.() } }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && !editing && selectConversation(conversation)}
    >
      {editing ? (
        <input
          className="conv-item__rename"
          value={draft}
          autoFocus
          onChange={(e) => setDraft(e.target.value)}
          onBlur={saveEdit}
          onKeyDown={handleKeyDown}
          onClick={(e) => e.stopPropagation()}
          aria-label="Rename conversation"
        />
      ) : (
        <span
          className="conv-item__title"
          onDoubleClick={(e) => { e.stopPropagation(); startEdit() }}
          title={conversation.title || 'Untitled'}
        >
          {conversation.title || 'Untitled'}
        </span>
      )}

      <button
        className="conv-item__delete"
        aria-label="Delete conversation"
        onClick={handleDelete}
        tabIndex={0}
      >
        ✕
      </button>
    </div>
  )
}
