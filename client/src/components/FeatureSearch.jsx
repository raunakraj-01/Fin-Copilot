import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { t } from '../i18n/index.js';
import { searchEntries, searchFeatures, suggestedKeys } from '../search/searchIndex.js';
import './feature-search.css';

const isTypingTarget = element => element && (element.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(element.tagName));

function Highlight({ text, query }) {
  const word = query.trim().split(/\s+/)[0]?.toLowerCase();
  const index = word ? text.toLowerCase().indexOf(word) : -1;
  if (index < 0) return text;
  return <>{text.slice(0, index)}<mark>{text.slice(index, index + word.length)}</mark>{text.slice(index + word.length)}</>;
}

export default function FeatureSearch({ pageLabels, onSelect }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapRef = useRef(null);
  const inputRef = useRef(null);
  const listId = useId();

  const results = useMemo(() => {
    if (!query.trim()) return suggestedKeys.map(key => searchEntries.find(entry => entry.key === key)).filter(Boolean);
    return searchFeatures(query);
  }, [query]);

  // Group by page while keeping the ranked order for keyboard navigation.
  const groups = useMemo(() => {
    const byPage = new Map();
    results.forEach((entry, index) => {
      if (!byPage.has(entry.page)) byPage.set(entry.page, []);
      byPage.get(entry.page).push({ entry, index });
    });
    return [...byPage.entries()];
  }, [results]);
  const ordered = groups.flatMap(([, items]) => items.map(item => item.entry));

  const close = () => { setOpen(false); setQuery(''); setActiveIndex(0); };
  const choose = entry => { if (!entry) return; close(); onSelect(entry, query.trim()); };

  useEffect(() => {
    const onKey = event => {
      const shortcut = (event.key === '/' && !isTypingTarget(event.target)) || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k');
      if (!shortcut) return;
      event.preventDefault();
      setOpen(true);
      requestAnimationFrame(() => inputRef.current?.focus());
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    inputRef.current?.focus();
    const onPointer = event => { if (!wrapRef.current?.contains(event.target)) close(); };
    document.addEventListener('mousedown', onPointer);
    return () => document.removeEventListener('mousedown', onPointer);
  }, [open]);

  const onKeyDown = event => {
    if (event.key === 'ArrowDown') { event.preventDefault(); setActiveIndex(value => Math.min(value + 1, ordered.length - 1)); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); setActiveIndex(value => Math.max(value - 1, 0)); }
    else if (event.key === 'Enter') { event.preventDefault(); choose(ordered[activeIndex]); }
    else if (event.key === 'Escape') { event.preventDefault(); close(); }
  };

  const optionId = index => `${listId}-option-${index}`;
  let position = -1;

  return <div className="kavach-search" ref={wrapRef}>
    <button type="button" className={`kavach-icon-btn kavach-search-trigger${open ? ' active' : ''}`} aria-label={t('Search features')}
      aria-expanded={open} title={`${t('Search features')} ( / )`} onClick={() => (open ? close() : setOpen(true))}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
      </svg>
    </button>
    {open && <div className="kavach-search-field" role="search">
      <svg className="kavach-search-field-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
      </svg>
      <input ref={inputRef} type="text" value={query} placeholder={t('Search features…')} aria-label={t('Search features')}
        role="combobox" aria-expanded="true" aria-controls={listId} aria-autocomplete="list"
        aria-activedescendant={ordered.length ? optionId(activeIndex) : undefined}
        onChange={event => { setQuery(event.target.value); setActiveIndex(0); }} onKeyDown={onKeyDown} autoComplete="off" spellCheck="false" />
      <kbd className="kavach-search-kbd" aria-hidden="true">Esc</kbd>
      <button type="button" className="kavach-search-close" aria-label={t('Close search')} onClick={close}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
      </button>
    </div>}
    {open && <div className="kavach-popover-menu kavach-search-results" id={listId} role="listbox" aria-label={t('Search results')}>
      {!query.trim() && <p className="kavach-search-hint">{t('Suggested')}</p>}
      {query.trim() && !ordered.length && <p className="kavach-search-empty">{t('No feature matches')} “{query.trim()}”</p>}
      {groups.map(([page, items]) => <div className="kavach-search-group" key={page} role="group" aria-label={pageLabels[page]}>
        {query.trim() && <p className="kavach-search-group-label">{pageLabels[page]}</p>}
        {items.map(({ entry }) => {
          position += 1;
          const index = position;
          return <div key={entry.key} id={optionId(index)} role="option" aria-selected={index === activeIndex}
            className={`kavach-search-option${index === activeIndex ? ' is-active' : ''}`}
            onMouseEnter={() => setActiveIndex(index)} onMouseDown={event => event.preventDefault()} onClick={() => choose(entry)}>
            <span className="kavach-search-option-title"><Highlight text={t(entry.title)} query={query} /></span>
            <span className="kavach-search-option-meta">{pageLabels[entry.page]}{entry.section ? ` › ${t(entry.section)}` : ''}</span>
          </div>;
        })}
      </div>)}
      <p className="kavach-search-footer" aria-hidden="true"><span><kbd>↑</kbd><kbd>↓</kbd> {t('to move')}</span><span><kbd>Enter</kbd> {t('to open')}</span></p>
    </div>}
  </div>;
}
