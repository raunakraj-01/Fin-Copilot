import React, { useEffect, useMemo, useState } from 'react';
import { api, json } from '../services/api.js';
import { buildQrSvgModel } from '../utils/qrSvg.js';

export default function TelegramConnect({ workspaceId }) {
  const [status, setStatus] = useState(null);
  const [linkData, setLinkData] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function loadStatus({ silent = false } = {}) {
    if (!workspaceId) return null;
    try {
      const data = await api(`/workspaces/${workspaceId}/telegram/status`);
      setStatus(data);
      return data;
    } catch (cause) {
      if (!silent) {
        setError(cause.message || 'Could not check Telegram status');
      }
      return null;
    }
  }

  useEffect(() => {
    setLinkData(null);
    setError('');
    setNotice('');
    loadStatus();
  }, [workspaceId]);

  // Auto-poll every 2.5s while an OTP link is active so scanning the QR on phone updates PC UI automatically
  useEffect(() => {
    if (!workspaceId || !linkData?.code || status?.linked) return undefined;
    const timer = setInterval(async () => {
      if (linkData.expiresAt && Date.now() > Date.parse(linkData.expiresAt)) {
        setLinkData(null);
        setNotice('Link code expired. Generate a fresh code to connect.');
        return;
      }
      const next = await loadStatus({ silent: true });
      if (next?.linked) {
        setLinkData(null);
        setNotice('Telegram connected automatically! You can now chat with the Fin-RAG bot.');
      }
    }, 2500);
    return () => clearInterval(timer);
  }, [workspaceId, linkData?.code, linkData?.expiresAt, status?.linked]);

  async function generateCode() {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const data = await json(`/workspaces/${workspaceId}/telegram/link-code`, 'POST', {});
      setLinkData(data);
      setNotice('One-time code generated. It expires in 10 minutes.');
    } catch (cause) {
      setError(cause.message || 'Could not generate link code');
    } finally {
      setBusy(false);
    }
  }

  async function unlinkTelegram() {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await json(`/workspaces/${workspaceId}/telegram/unlink`, 'POST', {});
      setLinkData(null);
      setNotice('Telegram account unlinked.');
      await loadStatus();
    } catch (cause) {
      setError(cause.message || 'Could not unlink Telegram');
    } finally {
      setBusy(false);
    }
  }

  function copyCommand() {
    if (!linkData?.code) return;
    navigator.clipboard?.writeText(`/link ${linkData.code}`)
      .then(() => setNotice('Copied /link command to clipboard.'))
      .catch(() => setError('Copy failed. Select and copy the command manually.'));
  }

  const botUsername = linkData?.botUsername || status?.botUsername || '';
  const qrTarget = linkData?.deepLink || (linkData?.code ? `/link ${linkData.code}` : '');
  const qrModel = useMemo(() => (qrTarget ? buildQrSvgModel(qrTarget) : null), [qrTarget]);

  return (
    <section className="card">
      <h2>Remote Telegram Fin-RAG</h2>
      <p>
        Link your personal Telegram DM to query your live invoices, payables, and 90-day cash outlook remotely via text or voice notes.
        Only your authorized workspaces are reachable, and group chats are blocked.
      </p>

      {status && !status.botConfigured && (
        <p className="decision-muted">
          Telegram bot is not enabled on this server yet (set <code>TELEGRAM_BOT_TOKEN</code> on your backend host).
        </p>
      )}

      {status?.botConfigured && status.linked && (
        <div className="decision-notice" role="status">
          <strong>Telegram Connected</strong>
          <p>
            Linked to {status.link.telegramUsername ? `@${status.link.telegramUsername}` : status.link.firstName || 'Telegram'} ({status.link.maskedChatId}).{' '}
            Use <code>/workspaces</code> and <code>/switch</code> inside Telegram to switch businesses.
          </p>
          <div className="form-actions">
            <button type="button" className="secondary" disabled={busy} onClick={unlinkTelegram}>
              Disconnect Telegram
            </button>
            <button type="button" className="secondary" disabled={busy} onClick={generateCode}>
              Relink / Generate new code
            </button>
          </div>
        </div>
      )}

      {status?.botConfigured && !status.linked && (
        <div className="form-actions">
          <button type="button" disabled={busy} onClick={generateCode}>
            {busy ? 'Generating…' : 'Connect Telegram'}
          </button>
        </div>
      )}

      {linkData && (
        <div className="decision-notice" style={{ marginTop: 12 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center' }}>
            {qrModel && (
              <div
                style={{
                  background: '#ffffff',
                  padding: 10,
                  borderRadius: 10,
                  border: '1px solid #d5ddd8',
                  textAlign: 'center',
                  flex: '0 0 auto',
                }}
              >
                <svg
                  width="168"
                  height="168"
                  viewBox={qrModel.viewBox}
                  role="img"
                  aria-label="QR code to link Telegram Fin-RAG bot"
                  style={{ display: 'block' }}
                >
                  <rect width={qrModel.size} height={qrModel.size} fill="#ffffff" />
                  <path d={qrModel.pathData} fill="#111a17" />
                </svg>
                <small style={{ display: 'block', marginTop: 6, color: '#16332d', fontWeight: 600 }}>
                  On PC? Scan with phone
                </small>
              </div>
            )}

            <div style={{ flex: '1 1 240px', minWidth: 0 }}>
              {linkData.deepLink && (
                <p style={{ marginTop: 0 }}>
                  <a className="kavach-btn-dark" href={linkData.deepLink} target="_blank" rel="noopener noreferrer">
                    Open in Telegram &amp; Link Automatically
                  </a>
                </p>
              )}
              <label>
                Or send this one-time command to {botUsername ? `@${botUsername}` : 'the bot'} in a private DM:
                <input readOnly value={`/link ${linkData.code}`} onFocus={e => e.target.select()} />
              </label>
              <div className="form-actions" style={{ marginTop: 8 }}>
                <button type="button" className="secondary" onClick={copyCommand}>Copy command</button>
                <button type="button" className="secondary" onClick={() => loadStatus()}>I have linked · Refresh status</button>
              </div>
              {!status?.linked && (
                <p className="decision-muted" style={{ marginBottom: 0, marginTop: 8 }}>
                  Waiting for Telegram <code>/start</code>… checking automatically every 2.5s.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {notice && <p role="status">{notice}</p>}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
