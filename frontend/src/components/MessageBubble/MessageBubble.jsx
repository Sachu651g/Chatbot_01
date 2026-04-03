import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'
import remarkGfm from 'remark-gfm'
import { useChat } from '../../context/ChatContext.jsx'
import './MessageBubble.css'

export default function MessageBubble({ message, isLast }) {
  const { regenerate } = useChat()
  const [copied, setCopied] = useState(false)

  const { role, content, isStreaming, isError, isInterrupted } = message

  const handleCopy = () => {
    navigator.clipboard.writeText(content).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }

  return (
    <div
      className={`bubble bubble--${role}${isError ? ' bubble--error' : ''}${isInterrupted ? ' bubble--interrupted' : ''}`}
      data-role={role}
    >
      <span className="bubble__role-label">
        {role === 'assistant' ? (
          <>
            <span className="bubble__j-icon">J</span>
            Jarva
          </>
        ) : 'You'}
      </span>
      <div className="bubble__content">
        {role === 'assistant' && !isError ? (
          <>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeHighlight]}
            >
              {content}
            </ReactMarkdown>
            {isStreaming && <span className="bubble__cursor" aria-hidden="true" />}
          </>
        ) : (
          <p className="bubble__text">{content}</p>
        )}

        {isInterrupted && (
          <span className="bubble__interrupted-label">Response interrupted</span>
        )}
      </div>

      <div className="bubble__actions">
        {!isStreaming && content && (
          <button
            className="bubble__action-btn"
            aria-label="Copy message"
            onClick={handleCopy}
            title="Copy"
          >
            {copied ? '✓' : '⎘'}
          </button>
        )}

        {role === 'assistant' && isLast && !isStreaming && (
          <button
            className="bubble__action-btn"
            aria-label="Regenerate response"
            onClick={regenerate}
            title={isError ? 'Retry' : 'Regenerate'}
          >
            {isError ? '↺ Retry' : '↺'}
          </button>
        )}
      </div>
    </div>
  )
}
