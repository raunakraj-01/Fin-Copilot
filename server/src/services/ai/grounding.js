// Guards for model-written replies: every rupee amount must trace back to the
// figures the model was given, and output must be plain text for web + Telegram.

const UNIT_MULTIPLIER = { k: 1e3, thousand: 1e3, l: 1e5, lakh: 1e5, lakhs: 1e5, lac: 1e5, lacs: 1e5, cr: 1e7, crore: 1e7, crores: 1e7 };
const UNIT_PATTERN = '(crores?|cr|lakhs?|lacs?|l|k|thousand)?';
const CURRENCY_AMOUNT = new RegExp(`(?:₹|\\brs\\.?|\\binr)\\s*[-−]?\\s*(\\d[\\d,]*(?:\\.\\d+)?)\\s*${UNIT_PATTERN}\\b`, 'gi');
const BARE_AMOUNT = new RegExp(`(\\d[\\d,]*(?:\\.\\d+)?)\\s*${UNIT_PATTERN}\\b`, 'gi');

function toPaise(number, unit) {
  const value = Number.parseFloat(number.replace(/,/g, ''));
  if (!Number.isFinite(value)) return null;
  return Math.round(value * (UNIT_MULTIPLIER[(unit || '').toLowerCase()] || 1) * 100);
}

function collect(text, pattern) {
  const amounts = [];
  for (const match of String(text || '').matchAll(pattern)) {
    const paise = toPaise(match[1], match[2]);
    if (paise !== null) amounts.push(paise);
  }
  return amounts;
}

/** Rupee amounts written with ₹ / Rs / INR, in paise. */
export function extractRupeeAmounts(text) {
  return collect(text, CURRENCY_AMOUNT);
}

/**
 * Checks that each rupee amount in `reply` matches a figure in `sourceText`
 * (or a number the owner typed), allowing rounding of up to 1% and a single
 * sum or difference of two provided figures (e.g. a shortfall).
 */
export function checkGrounding(reply, { sourceText = '', userMessage = '' } = {}) {
  const base = [...new Set([0, ...extractRupeeAmounts(sourceText), ...collect(userMessage, BARE_AMOUNT)])];
  const allowed = new Set(base);
  for (let i = 0; i < base.length; i += 1) {
    for (let j = i + 1; j < base.length; j += 1) {
      allowed.add(base[i] + base[j]);
      allowed.add(Math.abs(base[i] - base[j]));
    }
  }
  const candidates = [...allowed];
  const matches = paise => candidates.some(value => Math.abs(paise - value) <= Math.max(100, value * 0.01));
  const ungrounded = extractRupeeAmounts(reply).filter(paise => !matches(paise));
  return { ok: ungrounded.length === 0, ungrounded };
}

/** Removes Markdown the chat surfaces cannot render, keeping "- " bullets and line breaks. */
export function toPlainText(text) {
  return String(text || '')
    .replace(/\r\n/g, '\n')
    .replace(/```[a-z]*\n?/gi, '')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^(\s*)[*•]\s+/gm, '$1- ')
    .replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1$2')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

const FENCE_TAGS = /<\/?\s*(ledger_snapshot|ledger_records|calculated_answer|untrusted_user_question)\b[^>]*>/gi;

/** Stops data from closing or opening the prompt's data fences. */
export function stripFenceTags(text) {
  return String(text || '').replace(FENCE_TAGS, '');
}
