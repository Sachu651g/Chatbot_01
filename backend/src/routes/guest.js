import { Router } from 'express';
import * as geminiService from '../services/geminiService.js';
import { detectImageRequest, generateImage } from '../services/imageService.js';

const router = Router();

// In-memory guest conversation history (per-request, stateless)
// POST /guest/chat — SSE streaming chat without auth or DB
router.post('/chat', async (req, res) => {
  const { content, history = [] } = req.body;

  if (!content || typeof content !== 'string' || content.trim().length === 0) {
    return res.status(400).json({ error: 'Message content is required' });
  }

  // Set SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  let streamHandle = { abort: () => {} };

  try {
    // Check if this is an image generation request
    const imagePrompt = detectImageRequest(content.trim())
    console.log(`[image-detect] input="${content.trim()}" → prompt=${imagePrompt}`)
    if (imagePrompt) {
      try {
        res.write(`data: ${JSON.stringify({ type: 'token', content: `Generating image of **"${imagePrompt}"**... ⏳\n\n` })}\n\n`)
        const { imageUrl } = await generateImage(imagePrompt)
        const fullContent = `Here's your image of **"${imagePrompt}"**:\n\n![${imagePrompt}](${imageUrl})`
        res.write(`data: ${JSON.stringify({ type: 'image_done', content: fullContent })}\n\n`)
        res.write(`data: ${JSON.stringify({ type: 'done', messageId: `guest-${Date.now()}` })}\n\n`)
      } catch (imgErr) {
        const errMsg = `Sorry, I couldn't generate that image. ${imgErr.message}`
        res.write(`data: ${JSON.stringify({ type: 'token', content: errMsg })}\n\n`)
        res.write(`data: ${JSON.stringify({ type: 'done', messageId: `guest-${Date.now()}` })}\n\n`)
      }
      res.end()
      return
    }

    const onToken = (token) => {
      res.write(`data: ${JSON.stringify({ type: 'token', content: token })}\n\n`);
    };

    const onDone = () => {
      res.write(`data: ${JSON.stringify({ type: 'done', messageId: `guest-${Date.now()}` })}\n\n`);
      res.end();
    };

    const onError = (err) => {
      const msg = typeof err === 'string' ? err : (err.message || 'Something went wrong. Please try again.')
      res.write(`data: ${JSON.stringify({ type: 'error', message: msg })}\n\n`);
      res.end();
    };

    streamHandle = await geminiService.streamChat(history, content.trim(), onToken, onDone, onError);

    req.on('close', () => streamHandle.abort());
  } catch (err) {
    res.write(`data: ${JSON.stringify({ type: 'error', message: 'Failed to process request' })}\n\n`);
    res.end();
  }
});

export default router;
