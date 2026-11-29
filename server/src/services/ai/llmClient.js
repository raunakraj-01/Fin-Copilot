// Single entry point for Gemini calls: one client per key, one default model,
// a hard timeout, and failure logging that never includes the key or prompt.

export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash';
export const DEFAULT_TIMEOUT_MS = 8000;

let cached = null; // { apiKey, client }

export function isGeminiConfigured() {
  return Boolean(process.env.GEMINI_API_KEY);
}

export function geminiModel() {
  return process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
}

// Gemini 2.x accepts thinkingBudget: 0; Gemini 3.5+ rejects thinkingBudget and
// uses thinkingLevel instead. Short structured calls should spend no tokens thinking.
export function minimalThinking(model = geminiModel()) {
  return /^gemini-2\./.test(model) ? { thinkingBudget: 0 } : { thinkingLevel: 'MINIMAL' };
}

async function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (cached?.apiKey === apiKey) return cached.client;
  const { GoogleGenAI } = await import('@google/genai');
  cached = { apiKey, client: new GoogleGenAI({ apiKey }) };
  return cached.client;
}

export function logLlmIssue(purpose, model, details) {
  if (process.env.NODE_ENV === 'test') return;
  console.warn(`[llm] ${purpose} failed (model=${model})`, details);
}

/**
 * Returns { text, model, finishReason } when Gemini produced non-empty text,
 * or null when Gemini is not configured, timed out, errored or returned nothing.
 * Callers must treat null as "use the deterministic answer".
 */
export async function generateText({ purpose, contents, config = {}, timeoutMs = DEFAULT_TIMEOUT_MS }) {
  const client = await getClient();
  if (!client) return null;
  const model = geminiModel();
  const controller = new AbortController();
  let timer;
  const started = Date.now();
  try {
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => {
        controller.abort();
        reject(Object.assign(new Error(`timed out after ${timeoutMs}ms`), { name: 'TimeoutError' }));
      }, timeoutMs);
    });
    const response = await Promise.race([
      client.models.generateContent({ model, contents, config: { ...config, abortSignal: controller.signal } }),
      timeout,
    ]);
    const text = response?.text?.trim();
    const finishReason = response?.candidates?.[0]?.finishReason;
    if (!text) {
      logLlmIssue(purpose, model, { reason: 'empty_response', finishReason, ms: Date.now() - started });
      return null;
    }
    return { text, model, finishReason };
  } catch (error) {
    logLlmIssue(purpose, model, {
      reason: error?.name || 'Error',
      status: error?.status ?? error?.code,
      message: String(error?.message || '').split(process.env.GEMINI_API_KEY || '\u0000').join('[REDACTED]').slice(0, 200),
      ms: Date.now() - started,
    });
    return null;
  } finally {
    clearTimeout(timer);
  }
}
