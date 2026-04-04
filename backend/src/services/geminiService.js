import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const OLLAMA_BASE = process.env.OLLAMA_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama3';

function getModel() {
  const modelConfig = {};
  if (process.env.SYSTEM_PROMPT) {
    modelConfig.systemInstruction = { parts: [{ text: process.env.SYSTEM_PROMPT }] };
  }
  return genAI.getGenerativeModel({
    model: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
    ...modelConfig,
  });
}

function isRateLimit(raw = '') {
  return raw.includes('429') || raw.toLowerCase().includes('quota') ||
    raw.toLowerCase().includes('too many requests');
}

function isRetryable(raw = '') {
  return isRateLimit(raw) ||
    raw.includes('503') || raw.toLowerCase().includes('overloaded');
}

function sanitizeError(raw = '') {
  if (isRateLimit(raw)) return 'Rate limit reached on Gemini and Ollama fallback also failed. Please try again shortly.';
  if (raw.includes('401') || raw.toLowerCase().includes('api key') || raw.toLowerCase().includes('unauthorized'))
    return 'AI service configuration error. Please contact support.';
  if (raw.includes('503') || raw.toLowerCase().includes('overloaded') || raw.toLowerCase().includes('unavailable'))
    return 'The AI service is temporarily overloaded. Please try again shortly.';
  if (raw.includes('400') || raw.toLowerCase().includes('invalid'))
    return "Your message couldn't be processed. Please try rephrasing it.";
  return 'Something went wrong. Please try again.';
}

/**
 * Stream response from local Ollama as fallback.
 */
async function streamOllama(history, userMessage, onToken, onDone, onError, signal) {
  // Build messages array for Ollama chat API
  const messages = [];
  if (process.env.SYSTEM_PROMPT) {
    messages.push({ role: 'system', content: process.env.SYSTEM_PROMPT });
  }
  for (const msg of history.slice(-40)) {
    messages.push({ role: msg.role === 'assistant' ? 'assistant' : 'user', content: msg.content });
  }
  messages.push({ role: 'user', content: userMessage });

  try {
    const res = await fetch(`${OLLAMA_BASE}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: OLLAMA_MODEL, messages, stream: true }),
      signal,
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Ollama error ${res.status}: ${text}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop();
      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const json = JSON.parse(line);
          if (json.message?.content) onToken(json.message.content);
          if (json.done) { onDone(); return; }
        } catch {}
      }
    }
    onDone();
  } catch (err) {
    if (err.name === 'AbortError') return;
    onError({ status: 500, message: `Ollama fallback failed: ${err.message}` });
  }
}

/**
 * Stream a chat response — tries Gemini first, falls back to Ollama on rate limit.
 */
export async function streamChat(history, userMessage, onToken, onDone, onError, onResume) {
  const controller = new AbortController();

  const mappedHistory = history.map((msg) => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }],
  })).slice(-100);

  const contents = [
    ...mappedHistory,
    { role: 'user', parts: [{ text: userMessage }] },
  ];

  // 45-second timeout
  const timeoutId = setTimeout(() => {
    controller.abort();
    onError({ status: 504, message: 'AI service timed out. Please try again.' });
  }, 45000);

  const MAX_RETRIES = 1;
  let attempt = 0;
  let geminiRateLimited = false;

  while (attempt <= MAX_RETRIES) {
    if (controller.signal.aborted) break;
    try {
      const model = getModel();
      const result = await model.generateContentStream({ contents });

      for await (const chunk of result.stream) {
        if (controller.signal.aborted) break;
        onToken(chunk.text());
      }

      if (!controller.signal.aborted) {
        clearTimeout(timeoutId);
        onDone();
      }
      return { abort: () => controller.abort() };

    } catch (err) {
      const raw = err.message || '';
      if (isRateLimit(raw)) {
        geminiRateLimited = true;
        break; // Don't retry Gemini — go straight to Ollama
      }
      if (isRetryable(raw) && attempt < MAX_RETRIES) {
        attempt++;
        await new Promise(r => setTimeout(r, 3000));
        continue;
      }
      clearTimeout(timeoutId);
      if (!controller.signal.aborted) {
        onError({ status: 500, message: sanitizeError(raw) });
      }
      return { abort: () => controller.abort() };
    }
  }

  // Gemini rate limited — fall back to Ollama
  if (geminiRateLimited && !controller.signal.aborted) {
    console.log('[gemini] Rate limited — falling back to Ollama:', OLLAMA_MODEL);
    clearTimeout(timeoutId);
    // Tell frontend to resume the existing message (un-interrupt it)
    if (onResume) onResume();
    await streamOllama(history, userMessage, onToken, onDone, onError, controller.signal);
  }

  return { abort: () => controller.abort() };
}
