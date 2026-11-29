// Single entry point for Gemini calls: one client per key, a primary model with
// automatic fallback when it is overloaded, a hard deadline, and failure logging
// that never includes the key or prompt.

export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash';
export const DEFAULT_FALLBACK_MODEL = 'gemini-2.5-flash';
export const DEFAULT_TIMEOUT_MS = 8000;

let cached = null; // { apiKey, client }

export function isGeminiConfigured() {
  return Boolean(process.env.GEMINI_API_KEY);
}

export function geminiModel() {
  return process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
}

// Primary model first, then fallbacks. GEMINI_FALLBACK_MODEL accepts a comma list, or "none".
export function geminiModels() {
  const primary = geminiModel();
  const configured = process.env.GEMINI_FALLBACK_MODEL;
  const fallbacks = configured === undefined || configured === ''
    ? [DEFAULT_FALLBACK_MODEL]
    : configured.trim().toLowerCase() === 'none' ? [] : configured.split(',').map(m => m.trim()).filter(Boolean);
  return [primary, ...fallbacks.filter(m => m !== primary)];
}

const isGemini2 = model => /^gemini-2\./.test(model);

// Gemini 2.x accepts thinkingBudget: 0; Gemini 3.5+ rejects thinkingBudget and
// uses thinkingLevel instead. Short structured calls should spend no tokens thinking.
export function minimalThinking(model = geminiModel()) {
  return isGemini2(model) ? { thinkingBudget: 0 } : { thinkingLevel: 'MINIMAL' };
}

// Translates a thinking setting written for one model family to the model actually called.
function adaptThinking(config, model) {
  const thinking = config.thinkingConfig;
  if (!thinking) return config;
  if (isGemini2(model) && thinking.thinkingLevel) {
    const budget = { MINIMAL: 0, LOW: 1024, MEDIUM: 4096, HIGH: 8192 }[thinking.thinkingLevel] ?? 1024;
    return { ...config, thinkingConfig: { thinkingBudget: budget } };
  }
  if (!isGemini2(model) && thinking.thinkingBudget !== undefined) {
    return { ...config, thinkingConfig: { thinkingLevel: thinking.thinkingBudget === 0 ? 'MINIMAL' : 'LOW' } };
  }
  return config;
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

function describeError(error, started) {
  return {
    reason: error?.name || 'Error',
    status: error?.status ?? error?.code,
    message: String(error?.message || '').split(process.env.GEMINI_API_KEY || '\u0000').join('[REDACTED]').slice(0, 200),
    ms: Date.now() - started,
  };
}

// Overloaded, rate-limited, hanging, server-side or retired-model errors: worth trying the next model.
function shouldTryNextModel(error) {
  if (error?.name === 'TimeoutError') return true;
  const status = Number(error?.status ?? error?.code);
  if ([404, 429, 500, 503].includes(status)) return true;
  return /UNAVAILABLE|RESOURCE_EXHAUSTED|overloaded|high demand|no longer available/i.test(String(error?.message || ''));
}

// A model that just hung or was overloaded is tried last for a while, so later
// requests go straight to a model that is answering.
export const MODEL_COOLDOWN_MS = 5 * 60 * 1000;
const cooldownUntil = new Map();

function markUnhealthy(model) {
  cooldownUntil.set(model, Date.now() + MODEL_COOLDOWN_MS);
}

function healthyFirst(models) {
  const now = Date.now();
  const cooling = model => (cooldownUntil.get(model) || 0) > now;
  return [...models.filter(m => !cooling(m)), ...models.filter(cooling)];
}

export function resetModelHealth() {
  cooldownUntil.clear();
}

const timeoutError = ms => Object.assign(new Error(`timed out after ${ms}ms`), { name: 'TimeoutError' });

// One generateContent call that rejects with TimeoutError and aborts the request after timeoutMs.
async function callModel(client, { model, contents, config, timeoutMs }) {
  const controller = new AbortController();
  let timer;
  try {
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => {
        controller.abort();
        reject(timeoutError(timeoutMs));
      }, timeoutMs);
    });
    return await Promise.race([
      client.models.generateContent({ model, contents, config: { ...adaptThinking(config, model), abortSignal: controller.signal } }),
      timeout,
    ]);
  } finally {
    clearTimeout(timer);
  }
}

// Tries each model in turn until one responds, all within one deadline.
// While a backup remains, a model gets at most half the remaining time, so a hang
// cannot use up the whole deadline.
async function callWithFallback(client, { purpose, models, contents, config, deadline, started }) {
  const ordered = healthyFirst(models);
  let lastError;
  for (let i = 0; i < ordered.length; i += 1) {
    const model = ordered[i];
    const isLast = i === ordered.length - 1;
    const remaining = deadline - Date.now();
    if (remaining <= 0) throw lastError || timeoutError(deadline - started);
    const timeoutMs = isLast ? remaining : Math.min(remaining, Math.max(1000, Math.floor(remaining / 2)));
    try {
      return { response: await callModel(client, { model, contents, config, timeoutMs }), model };
    } catch (error) {
      lastError = error;
      const tryNext = shouldTryNextModel(error);
      if (tryNext) markUnhealthy(model);
      if (!tryNext || isLast) throw Object.assign(error, { model });
      logLlmIssue(purpose, model, { ...describeError(error, started), next: `trying ${ordered[i + 1]}` });
    }
  }
  throw lastError;
}

/**
 * Returns { text, model, finishReason } when Gemini produced non-empty text,
 * or null when Gemini is not configured, timed out, errored or returned nothing.
 * Callers must treat null as "use the deterministic answer".
 */
export async function generateText({ purpose, contents, config = {}, timeoutMs = DEFAULT_TIMEOUT_MS }) {
  const client = await getClient();
  if (!client) return null;
  const started = Date.now();
  try {
    const { response, model } = await callWithFallback(client, {
      purpose, models: geminiModels(), contents, config, deadline: started + timeoutMs, started,
    });
    const text = response?.text?.trim();
    const finishReason = response?.candidates?.[0]?.finishReason;
    if (!text) {
      logLlmIssue(purpose, model, { reason: 'empty_response', finishReason, ms: Date.now() - started });
      return null;
    }
    return { text, model, finishReason };
  } catch (error) {
    logLlmIssue(purpose, error?.model || geminiModel(), describeError(error, started));
    return null;
  }
}

/**
 * Lets Gemini call local tools before answering.
 * `runTool(name, args)` executes a call and returns a JSON-serialisable result.
 * Returns { text, model, finishReason, toolCalls: [{ name, args, result }] } or null.
 * The whole exchange shares one deadline; after maxToolRounds the model must answer.
 * The first round may fall back to another model; later rounds stay on that model.
 */
export async function generateWithTools({
  purpose, contents, config = {}, functionDeclarations, runTool, maxToolRounds = 3, timeoutMs = 30000,
}) {
  const client = await getClient();
  if (!client) return null;
  const started = Date.now();
  const deadline = started + timeoutMs;
  const conversation = [...contents];
  const toolCalls = [];
  let models = geminiModels();
  try {
    for (let round = 0; ; round += 1) {
      const allowTools = round < maxToolRounds;
      const { response, model } = await callWithFallback(client, {
        purpose,
        models,
        contents: conversation,
        config: allowTools ? { ...config, tools: [{ functionDeclarations }] } : config,
        deadline,
        started,
      });
      models = [model];
      const calls = allowTools ? (response?.functionCalls || []) : [];
      if (!calls.length) {
        const text = response?.text?.trim();
        const finishReason = response?.candidates?.[0]?.finishReason;
        if (!text) {
          logLlmIssue(purpose, model, { reason: 'empty_response', finishReason, rounds: round, ms: Date.now() - started });
          return null;
        }
        return { text, model, finishReason, toolCalls };
      }
      // Send the model turn back unchanged so thought signatures survive.
      const modelTurn = response.candidates?.[0]?.content
        || { role: 'model', parts: calls.map(call => ({ functionCall: call })) };
      conversation.push(modelTurn);
      const responses = [];
      for (const call of calls) {
        const result = await runTool(call.name, call.args || {});
        toolCalls.push({ name: call.name, args: call.args || {}, result });
        responses.push({ functionResponse: { ...(call.id ? { id: call.id } : {}), name: call.name, response: { result } } });
      }
      conversation.push({ role: 'user', parts: responses });
    }
  } catch (error) {
    logLlmIssue(purpose, error?.model || models[0], { ...describeError(error, started), toolCalls: toolCalls.length });
    return null;
  }
}
