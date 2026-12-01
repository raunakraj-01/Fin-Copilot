// @vitest-environment jsdom
import React, { useRef, useState } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import FeatureSearch from '../../client/src/components/FeatureSearch.jsx';
import { searchEntries, searchFeatures } from '../../client/src/search/searchIndex.js';
import useSearchIsolation from '../../client/src/search/useSearchIsolation.js';

afterEach(cleanup);

const pageLabels = { outlook: 'Dashboard', setup: 'Setup', operations: 'Operations', actions: 'Action Center',
  rescue: 'Rescue Planner', shock: 'Shock Lab', orders: 'Buyer search', copilot: 'RAG Assistant' };

it('ranks the matching feature first, including keyword matches', () => {
  expect(searchFeatures('telegram')[0].key).toBe('telegram');
  expect(searchFeatures('monte carlo')[0].key).toBe('monte-carlo');
  expect(searchFeatures('msme tax')[0].key).toBe('section-43b');
  expect(searchFeatures('bot')[0].key).toBe('telegram');
  expect(searchFeatures('   ')).toEqual([]);
  expect(searchFeatures('zzzz-no-such-feature')).toEqual([]);
});

it('gives every entry a unique key and a page', () => {
  const keys = searchEntries.map(entry => entry.key);
  expect(new Set(keys).size).toBe(keys.length);
  searchEntries.forEach(entry => expect(pageLabels[entry.page]).toBeTruthy());
});

it('opens from the round button, filters as you type and selects with Enter', async () => {
  const onSelect = vi.fn();
  render(<FeatureSearch pageLabels={pageLabels} onSelect={onSelect} />);
  fireEvent.click(screen.getByRole('button', { name: 'Search features' }));
  const input = await screen.findByRole('combobox', { name: 'Search features' });
  expect(screen.getByRole('option', { name: /Telegram connect/ })).toBeTruthy();
  fireEvent.change(input, { target: { value: 'telegram' } });
  expect(screen.getAllByRole('option')[0].textContent).toMatch(/Telegram connect/);
  fireEvent.keyDown(input, { key: 'Enter' });
  expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ key: 'telegram', page: 'setup' }), 'telegram');
  expect(screen.queryByRole('combobox')).toBeNull();
});

it('opens with the / shortcut and closes on Escape', async () => {
  render(<FeatureSearch pageLabels={pageLabels} onSelect={() => {}} />);
  fireEvent.keyDown(window, { key: '/' });
  const input = await screen.findByRole('combobox', { name: 'Search features' });
  fireEvent.change(input, { target: { value: 'nothing-matches-this' } });
  expect(screen.getByText(/No feature matches/)).toBeTruthy();
  fireEvent.keyDown(input, { key: 'Escape' });
  expect(screen.queryByRole('combobox')).toBeNull();
});

function IsolationHarness() {
  const ref = useRef(null);
  const [target, setTarget] = useState('telegram');
  const [late, setLate] = useState(false);
  useSearchIsolation(ref, target, 1);
  return <>
    <button type="button" onClick={() => setTarget(null)}>clear</button>
    <button type="button" onClick={() => setLate(true)}>render late card</button>
    <div ref={ref}>
      <h1>Setup</h1>
      <section><div data-search-id="bank-reconciliation">Bank card</div><div data-search-id="telegram">Telegram card</div></section>
      <section>{late && <div data-search-id="trust-center">Late card</div>}</section>
      <div role="dialog">Explainer</div>
    </div>
  </>;
}

it('hides everything except the chosen card, keeps dialogs, and restores on clear', async () => {
  render(<IsolationHarness />);
  const hidden = text => screen.getByText(text).closest('.search-isolated') !== null;
  expect(hidden('Telegram card')).toBe(false);
  expect(hidden('Bank card')).toBe(true);
  expect(hidden('Setup')).toBe(true);
  expect(hidden('Explainer')).toBe(false);
  fireEvent.click(screen.getByText('render late card'));
  await waitFor(() => expect(hidden('Late card')).toBe(true));
  await act(async () => { fireEvent.click(screen.getByText('clear')); });
  expect(document.querySelectorAll('.search-isolated').length).toBe(0);
  expect(document.querySelectorAll('.search-hit').length).toBe(0);
});
