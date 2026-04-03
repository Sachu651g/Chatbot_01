import { useState, useRef, useEffect, useCallback } from "react"
import { useChat } from "../../context/ChatContext.jsx"
import "./InputBar.css"

const MAX_CHARS = 4000

export default function InputBar() {
  const { sendMessage, stopStreaming, isStreaming } = useChat()
  const [value, setValue] = useState("")
  const [isListening, setIsListening] = useState(false)
  const textareaRef = useRef(null)
  const recognitionRef = useRef(null)

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) return
    const rec = new SpeechRecognition()
    rec.continuous = false
    rec.interimResults = true
    rec.lang = "en-US"
    rec.onresult = (e) => {
      const transcript = Array.from(e.results).map(r => r[0].transcript).join("")
      setValue(transcript)
    }
    rec.onend = () => setIsListening(false)
    rec.onerror = () => setIsListening(false)
    recognitionRef.current = rec
  }, [])

  // Ctrl+/ or Ctrl+L focuses the input
  useEffect(() => {
    const handleGlobalKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === '/' || e.key === 'l')) {
        e.preventDefault()
        textareaRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handleGlobalKey)
    return () => window.removeEventListener('keydown', handleGlobalKey)
  }, [])

  const toggleVoice = () => {
    if (!recognitionRef.current) return
    if (isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
    } else {
      recognitionRef.current.start()
      setIsListening(true)
    }
  }

  const resetHeight = () => {
    if (textareaRef.current) textareaRef.current.style.height = "auto"
  }

  const handleChange = (e) => {
    const newVal = e.target.value
    if (newVal.length > MAX_CHARS) return
    setValue(newVal)
    const ta = e.target
    ta.style.height = "auto"
    const lineHeight = parseInt(getComputedStyle(ta).lineHeight, 10) || 22
    ta.style.height = Math.min(ta.scrollHeight, lineHeight * 6) + "px"
  }

  const handleSubmit = () => {
    const trimmed = value.trim()
    if (!trimmed || isStreaming) return
    sendMessage(trimmed)
    setValue("")
    resetHeight()
  }

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit()
    }
  }

  const hasVoice = !!(window.SpeechRecognition || window.webkitSpeechRecognition)
  const charCount = value.length
  const isNearLimit = charCount > MAX_CHARS * 0.85

  return (
    <div className="input-bar">
      <div className="input-bar__inner">
        {hasVoice && (
          <button
            className={`input-bar__btn input-bar__btn--voice${isListening ? " input-bar__btn--listening" : ""}`}
            aria-label={isListening ? "Stop voice input" : "Start voice input"}
            onClick={toggleVoice}
            type="button"
            title={isListening ? "Listening... click to stop" : "Voice input"}
          >
            {isListening ? "🔴" : "🎤"}
          </button>
        )}

        <textarea
          ref={textareaRef}
          className="input-bar__textarea"
          aria-label="Message input"
          placeholder={isListening ? "Listening..." : "Ask Jarva anything..."}
          value={value}
          rows={1}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          disabled={isStreaming}
        />

        {isStreaming ? (
          <button
            className="input-bar__btn input-bar__btn--stop"
            aria-label="Stop generating"
            onClick={stopStreaming}
          >
            &#9632;
          </button>
        ) : (
          <button
            className="input-bar__btn input-bar__btn--send"
            aria-label="Send message"
            onClick={handleSubmit}
            disabled={!value.trim()}
          >
            &#8593;
          </button>
        )}
      </div>
      <div className="input-bar__footer">
        <p className="input-bar__hint">
          Enter to send &middot; Shift+Enter for new line{hasVoice ? " · 🎙️ Voice" : ""} · Ctrl+/ to focus
        </p>
        {charCount > 0 && (
          <span className={`input-bar__char-count${isNearLimit ? " input-bar__char-count--warn" : ""}`}>
            {charCount}/{MAX_CHARS}
          </span>
        )}
      </div>
    </div>
  )
}