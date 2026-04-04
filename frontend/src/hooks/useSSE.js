import { getToken } from '../api/client.js'
import { useCallback } from 'react'

export function useSSE() {
  const startSSE = useCallback((url, body, onToken, onDone, onError, onImageDone, onTitle, onResume) => {
    const controller = new AbortController()
    const token = getToken()
    const headers = { 'Content-Type': 'application/json' }
    if (token) headers['Authorization'] = `Bearer ${token}`

    fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal: controller.signal,
    }).then(async (res) => {
      if (!res.ok) { onError(`Request failed: ${res.status}`); return }
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop()
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const event = JSON.parse(line.slice(6))
              if (event.type === 'token') onToken(event.content)
              else if (event.type === 'image_done') {
                if (onImageDone) onImageDone(event.content)
                else onToken(event.content)
              }
              else if (event.type === 'done') onDone(event.messageId)
              else if (event.type === 'error') onError(event.message)
              else if (event.type === 'title' && onTitle) onTitle(event.conversationId, event.title)
              else if (event.type === 'resume' && onResume) onResume()
            } catch {}
          }
        }
      }
    }).catch((err) => { if (err.name !== 'AbortError') onError(err.message) })

    return () => controller.abort()
  }, [])

  return { startSSE }
}
