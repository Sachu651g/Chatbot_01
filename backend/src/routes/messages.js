import { Router } from 'express';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { rateLimiter } from '../middleware/rateLimiter.js';
import { validate, sendMessageSchema } from '../middleware/validate.js';
import * as chatService from '../services/chatService.js';
import * as geminiService from '../services/geminiService.js';
import { detectImageRequest, generateImage } from '../services/imageService.js';
import pool from '../db/pool.js';

const router = Router();

// GET /:id/messages — paginated message history
router.get('/:id/messages', authMiddleware, async (req, res, next) => {
  try {
    const data = await chatService.getMessages(req.params.id, req.user.sub, req.query.page);
    return res.json(data);
  } catch (err) {
    next(err);
  }
});

// POST /:id/messages — SSE streaming chat
router.post('/:id/messages', authMiddleware, rateLimiter, validate(sendMessageSchema), async (req, res) => {
  const { id } = req.params;
  const { content } = req.body;
  const userId = req.user.sub;

  // Set SSE headers
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  let streamHandle = { abort: () => {} };

  try {
    // Verify conversation ownership
    await chatService.getConversation(id, userId);

    // Save user message
    await chatService.saveMessage(id, 'user', content);

    // Auto-title if this is the first message
    const countResult = await pool.query(
      'SELECT COUNT(*) FROM messages WHERE conversation_id=$1',
      [id]
    );
    if (parseInt(countResult.rows[0].count, 10) === 1) {
      const updated = await chatService.autoTitle(id, content);
      // Notify frontend of the new title
      res.write(`data: ${JSON.stringify({ type: 'title', title: updated.title, conversationId: id })}\n\n`);
    }

    // Fetch full history for context
    const historyResult = await pool.query(
      'SELECT role, content FROM messages WHERE conversation_id=$1 ORDER BY created_at ASC',
      [id]
    );
    const history = historyResult.rows;

    // Check if this is an image generation request
    const imagePrompt = detectImageRequest(content)
    console.log(`[image-detect] input="${content}" → prompt=${imagePrompt}`)
    if (imagePrompt) {
      try {
        res.write(`data: ${JSON.stringify({ type: 'token', content: `Generating image of **"${imagePrompt}"**... ⏳\n\n` })}\n\n`)
        const { imageUrl, source } = await generateImage(imagePrompt)
        const fullContent = `Here's your image of **"${imagePrompt}"**:\n\n![${imagePrompt}](${imageUrl})`
        const saved = await chatService.saveMessage(id, 'assistant', fullContent)
        res.write(`data: ${JSON.stringify({ type: 'image_done', content: fullContent })}\n\n`)
        res.write(`data: ${JSON.stringify({ type: 'done', messageId: saved.id })}\n\n`)
      } catch (imgErr) {
        const errMsg = `Sorry, I couldn't generate that image. ${imgErr.message}`
        const saved = await chatService.saveMessage(id, 'assistant', errMsg)
        res.write(`data: ${JSON.stringify({ type: 'token', content: errMsg })}\n\n`)
        res.write(`data: ${JSON.stringify({ type: 'done', messageId: saved.id })}\n\n`)
      }
      res.end()
      return
    }

    // Stream from Gemini (with Ollama fallback on rate limit)
    let assistantContent = '';

    const onToken = (token) => {
      assistantContent += token;
      res.write(`data: ${JSON.stringify({ type: 'token', content: token })}\n\n`);
    };

    const onResume = () => {
      // Tell frontend to un-interrupt the current message and keep streaming
      res.write(`data: ${JSON.stringify({ type: 'resume' })}\n\n`);
    };

    const onDone = async () => {
      try {
        const saved = await chatService.saveMessage(id, 'assistant', assistantContent);
        res.write(`data: ${JSON.stringify({ type: 'done', messageId: saved.id })}\n\n`);
      } catch {
        res.write(`data: ${JSON.stringify({ type: 'error', message: 'Failed to save message' })}\n\n`);
      }
      res.end();
    };

    const onError = (err) => {
      const msg = typeof err === 'string' ? err : (err.message || 'Something went wrong. Please try again.')
      res.write(`data: ${JSON.stringify({ type: 'error', message: msg })}\n\n`);
      res.end();
    };

    streamHandle = await geminiService.streamChat(history, content, onToken, onDone, onError, onResume);

    // Handle client disconnect
    req.on('close', () => {
      streamHandle.abort();
    });
  } catch (err) {
    res.write(`data: ${JSON.stringify({ type: 'error', message: err.message })}\n\n`);
    res.end();
  }
});

export default router;
