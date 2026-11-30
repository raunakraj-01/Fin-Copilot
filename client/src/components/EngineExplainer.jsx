import React from 'react';
import { t } from '../i18n/index.js';

const EXPLAINERS = {
  monteCarlo: {
    tag: 'BEFORE YOU START · MONTE CARLO RISK',
    title: 'What is Monte Carlo Risk?',
    subtitle: 'A simple way to see how bad things could get if payments arrive late.',
    intro: 'Your normal cash outlook assumes every customer pays on the date you expect. Real life is rarely that neat — some buyers pay a few days late, some pay early. Monte Carlo Risk plays out your next few months hundreds of times, each time with slightly different payment dates, and shows you the range of what could happen.',
    cards: [
      { badge: 'Think of it like', title: 'Rolling the dice 1,000 times',
        text: 'Instead of one guess, we try 1,000 possible futures. In each one, payments move a little earlier or later, just like they do in real business.' },
      { badge: 'You will see', title: 'Your chance of running short',
        text: 'For example, “12% chance cash drops below zero” means in 120 out of 1,000 futures you would not have enough cash on some day.' },
      { badge: 'You will see', title: 'A bad-case balance',
        text: 'The lowest cash you might reach on a bad month (only 1 in 20 futures is worse). Use it to decide how much buffer to keep.' },
      { badge: 'Good to know', title: 'Nothing is changed',
        text: 'This is only a practice run. Your invoices, bills and cash records stay exactly as they are.' },
    ],
    tip: 'Tip: if the chance of running short is high, look at the Rescue plan or follow up early with buyers who often pay late.',
  },
  section43b: {
    tag: 'BEFORE YOU START · SECTION 43B(h)',
    title: 'What is the Section 43B(h) Auditor?',
    subtitle: 'A check that you pay small suppliers on time — and that your buyers pay you on time.',
    intro: 'Indian tax law (Section 43B(h) of the Income Tax Act) protects small businesses registered as MSMEs. If you owe money to an MSME supplier and pay late, you cannot claim that expense when filing tax for that year — so your tax bill can go up. This tool looks at your bills and invoices and warns you before that happens.',
    cards: [
      { badge: 'The rule', title: '15 or 45 days',
        text: 'Pay MSME suppliers within 15 days. If you have a written agreement with them, you get up to 45 days — never more.' },
      { badge: 'If you pay late', title: 'Higher tax',
        text: 'The late amount is not counted as your expense that year, which can add roughly 30% of that amount to your tax.' },
      { badge: 'If you are the MSME', title: 'Buyers owe you interest',
        text: 'Under the MSMED Act, buyers who pay you late owe interest. The tool shows how much and can help you draft a polite reminder.' },
      { badge: 'You will see', title: 'Bills to pay first',
        text: 'A list of supplier bills close to their deadline, plus upcoming GST payment dates, so you can plan your cash.' },
    ],
    tip: 'This is a helpful early warning, not legal advice. Check final tax decisions with your CA.',
  },
};

export default function EngineExplainer({ engine, onAccept, onClose }) {
  const copy = EXPLAINERS[engine];
  if (!copy) return null;
  return (
    <div className="inspector-overlay" role="dialog" aria-modal="true" aria-label={t(copy.title)}>
      <div className="inspector-modal engine-explainer">
        <div className="inspector-header">
          <div>
            <span className="inspector-tag">
              <span className="kavach-kicker-dot" />
              {t(copy.tag)}
            </span>
            <h2>{t(copy.title)}</h2>
            <small>{t(copy.subtitle)}</small>
          </div>
          <button type="button" className="defense-close-btn" onClick={onClose}>
            ✕ {t('Close')}
          </button>
        </div>

        <div className="inspector-body">
          <section className="inspector-section">
            <p className="engine-explainer-intro">{t(copy.intro)}</p>
          </section>
          <section className="inspector-section">
            <div className="complexity-grid">
              {copy.cards.map(card => (
                <div className="complexity-card" key={card.title}>
                  <span className="complexity-badge">{t(card.badge)}</span>
                  <strong>{t(card.title)}</strong>
                  <p>{t(card.text)}</p>
                </div>
              ))}
            </div>
          </section>
          <p className="engine-explainer-tip">{t(copy.tip)}</p>
          <div className="engine-explainer-actions">
            <button type="button" className="secondary" onClick={onClose}>{t('Not now')}</button>
            <button type="button" onClick={onAccept}>{t('I understand')}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
