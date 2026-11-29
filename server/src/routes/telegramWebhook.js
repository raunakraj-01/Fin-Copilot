import { Router } from 'express';
import { asyncRoute, fail } from '../utils/http.js';
import { handleTelegramUpdate, verifyTelegramSecretHeader } from '../services/ai/telegramCopilot.js';

const ACK_AFTER_MS = 8000;
const router = Router();

router.post('/', asyncRoute(async (req, res) => {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) {
    fail(503, 'TELEGRAM_NOT_CONFIGURED', 'Telegram bot is not configured');
  }

  const secretHeader = req.get('X-Telegram-Bot-Api-Secret-Token');
  if (!verifyTelegramSecretHeader(secretHeader, token)) {
    fail(401, 'UNAUTHORIZED', 'Invalid Telegram webhook secret token');
  }

  // Telegram retries a webhook that answers slowly (cold starts, multi-step AI answers).
  // Acknowledge within ACK_AFTER_MS and let the reply finish in the background;
  // the update id is already marked as seen, so a retry cannot double-answer.
  const work = handleTelegramUpdate(req.body, { token }).catch(error => {
    console.error('[TelegramWebhook] update failed:', error?.message);
    return { ok: true, handled: 'error' };
  });
  let timer;
  const ack = new Promise(resolve => { timer = setTimeout(() => resolve({ ok: true, deferred: true }), ACK_AFTER_MS); });
  const result = await Promise.race([work, ack]);
  clearTimeout(timer);
  res.status(200).json(result || { ok: true });
}));

export default router;
