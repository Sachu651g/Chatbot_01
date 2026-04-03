/**
 * imageService.js
 * Image generation using Pollinations.AI (free, no API key required).
 * Returns a direct image URL — no base64 encoding needed.
 */

/**
 * Detect if a user message is requesting image generation.
 * Returns the extracted prompt string, or null if not an image request.
 */
export function detectImageRequest(message) {
  const msg = message.trim()

  const extractPatterns = [
    /(?:generate|create|make|produce|draw|show|give|get)\s+(?:me\s+)?(?:a\s+|an\s+)?(?:image|picture|photo|illustration|artwork|painting|sketch)\s+(?:of|showing|about|for|depicting|with)?\s*(.+)/i,
    /^draw\s+me\s+(.+)/i,
    /^draw\s+(.+)/i,
    /^paint\s+(?:me\s+)?(.+)/i,
    /^illustrate\s+(.+)/i,
    /^visualize\s+(.+)/i,
    /^imagine\s+(.+)/i,
    /^(?:a\s+)?picture\s+of\s+(.+)/i,
    /^(?:a\s+)?photo\s+of\s+(.+)/i,
    /^(?:an?\s+)?image\s+of\s+(.+)/i,
    /^show\s+me\s+(.+?)(?:\s+image[s]?|\s+picture[s]?|\s+photo[s]?)?$/i,
  ]

  for (const pattern of extractPatterns) {
    const match = msg.match(pattern)
    if (match) {
      const prompt = match[match.length - 1].trim()
        .replace(/\s+image[s]?$/i, '')
        .replace(/\s+picture[s]?$/i, '')
        .replace(/\s+photo[s]?$/i, '')
        .trim()
      if (prompt.length > 0) return prompt
    }
  }

  const suffixMatch = msg.match(/^(.+?)\s+(?:image[s]?|picture[s]?|photo[s]?|illustration[s]?|artwork[s]?)$/i)
  if (suffixMatch) {
    const prompt = suffixMatch[1].trim()
    if (prompt.length > 1 && prompt.length < 120 && !prompt.includes('?')) {
      return prompt
    }
  }

  const adjMatch = msg.match(/^(?:generate|create|make|produce)\s+(?:a\s+|an\s+)?(.+?)\s+(?:image[s]?|picture[s]?|photo[s]?)$/i)
  if (adjMatch) return adjMatch[1].trim()

  return null
}

/**
 * Generate image URL using Pollinations.AI.
 * Completely free, no API key, returns a stable image URL.
 */
export async function generateImage(prompt) {
  const encoded = encodeURIComponent(prompt)
  // Pollinations returns a real image at this URL — no download needed
  const imageUrl = `https://image.pollinations.ai/prompt/${encoded}?width=1024&height=768&nologo=true&seed=${Date.now()}`
  console.log(`[image-gen] Pollinations URL: ${imageUrl}`)
  return { imageUrl, source: 'Pollinations.AI' }
}
