// @vitest-environment jsdom
import React from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import TelegramConnect from '../../client/src/components/TelegramConnect.jsx';
import { buildQrSvgModel, encodeQrMatrix } from '../../client/src/utils/qrSvg.js';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('encodes valid ISO 18004 QR matrices with finder and timing patterns for deep links', () => {
  const url = 'https://t.me/kavach_test_bot?start=0123456789abcdef0123456789abcdef';
  const encoded = encodeQrMatrix(url);
  expect(encoded).toBeTruthy();
  const { size, modules } = encoded;
  expect(size).toBeGreaterThanOrEqual(29);

  for (let i = 0; i < 7; i += 1) {
    expect(modules[0][i]).toBe(1);
    expect(modules[6][i]).toBe(1);
    expect(modules[i][0]).toBe(1);
    expect(modules[i][6]).toBe(1);
  }
  expect(modules[3][3]).toBe(1);
  expect(modules[1][1]).toBe(0);
  expect(modules[3][size - 4]).toBe(1);
  expect(modules[size - 4][3]).toBe(1);
  expect(modules[6][8]).toBe(1);
  expect(modules[6][9]).toBe(0);

  const svgModel = buildQrSvgModel(url);
  expect(svgModel.viewBox).toBe(`0 0 ${size + 8} ${size + 8}`);
  expect(svgModel.pathData.length).toBeGreaterThan(100);
});

it('renders PC QR code and auto-polls status until Telegram connects', async () => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
  let linkedState = false;
  const fetchMock = vi.fn(async (url, init) => {
    const target = String(url);
    if (target.endsWith('/telegram/status')) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          botConfigured: true,
          botUsername: 'kavach_test_bot',
          transport: 'webhook',
          linked: linkedState,
          link: linkedState ? { telegramUsername: 'owner_tg', maskedChatId: '•••4321' } : null,
        }),
      };
    }
    if (target.endsWith('/telegram/link-code') && init?.method === 'POST') {
      return {
        ok: true,
        status: 201,
        json: async () => ({
          code: '0123456789abcdef0123456789abcdef',
          expiresAt: new Date(Date.now() + 600_000).toISOString(),
          botConfigured: true,
          botUsername: 'kavach_test_bot',
          deepLink: 'https://t.me/kavach_test_bot?start=0123456789abcdef0123456789abcdef',
        }),
      };
    }
    return { ok: false, status: 404, json: async () => ({ error: { message: 'Not found' } }) };
  });
  vi.stubGlobal('fetch', fetchMock);

  render(<TelegramConnect workspaceId="ws-1" />);

  const connectBtn = await screen.findByRole('button', { name: 'Connect Telegram' });
  fireEvent.click(connectBtn);

  const qrImg = await screen.findByRole('img', { name: /QR code to link Telegram Fin-RAG bot/ });
  expect(qrImg).toBeTruthy();
  const deepLink = screen.getByRole('link', { name: /Open in Telegram & Link Automatically/ });
  expect(deepLink.getAttribute('href')).toBe('https://t.me/kavach_test_bot?start=0123456789abcdef0123456789abcdef');

  // Simulate user tapping Start on phone -> next auto-poll tick flips UI automatically
  linkedState = true;
  await act(async () => {
    await vi.advanceTimersByTimeAsync(2600);
  });

  expect(screen.getByText('Telegram Connected')).toBeTruthy();
  expect(screen.getByText(/•••4321/)).toBeTruthy();
  expect(screen.queryByRole('img', { name: /QR code to link Telegram Fin-RAG bot/ })).toBeNull();
});
