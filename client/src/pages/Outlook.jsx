import { t, useLanguage, locale } from '../i18n/index.js';
import React, { useEffect, useState } from 'react';
import { CartesianGrid, Area, AreaChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import './Outlook/outlook-redesign.css';
import { api } from '../services/api.js';
import PaymentPromises from '../components/PaymentPromises.jsx';
import SpendingCheck from '../components/SpendingCheck.jsx';
import ExecutiveDossier from '../components/ExecutiveDossier.jsx';
import CapitalHealthGauge from '../components/CapitalHealthGauge.jsx';
import WhatIfSimulator from '../components/WhatIfSimulator.jsx';
import EngineeringInspector from '../components/EngineeringInspector.jsx';
import MonteCarloEngine from '../components/MonteCarloEngine.jsx';
import Section43bAuditor from '../components/Section43bAuditor.jsx';
import EngineExplainer from '../components/EngineExplainer.jsx';
import { PageSection, SectionNav } from '../components/PageSections.jsx';
import { exportForecastToCsv, exportToTallyXml } from '../services/exportAudit.js';

const outlookSections = [
  { id: 'overview', title: 'Overview' },
  { id: 'analysis', title: 'Analysis & exports' },
  { id: 'spending', title: 'Spending & commitments' },
  { id: 'schedule', title: 'Schedule & drivers' },
];

const money = value => new Intl.NumberFormat(locale(), { style: 'currency', currency: 'INR' }).format(value / 100);
const compactMoney = value => new Intl.NumberFormat(locale(), { style: 'currency', currency: 'INR', notation: 'compact', maximumFractionDigits: 1 }).format(value / 100);

export default function Outlook({ workspaceId, onNavigate, user, workspaceName, businessRole = 'owner', isDemo = false, onResetDemo, demoResetBusy = false, promiseDraft, onPromiseDraftConsumed, searchTarget, onSearchClear }) {
  useLanguage();
  const [forecast, setForecast] = useState(null);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);
  const [forecastRefreshKey, setForecastRefreshKey] = useState(0);
  const [showDossier, setShowDossier] = useState(false);
  const [showSimulator, setShowSimulator] = useState(false);
  const [showInspector, setShowInspector] = useState(false);
  const [showMonteCarlo, setShowMonteCarlo] = useState(false);
  const [showSection43b, setShowSection43b] = useState(false);
  const [explainEngine, setExplainEngine] = useState('');
  const [horizonDays, setHorizonDays] = useState(90);

  useEffect(() => {
    if (!workspaceId) return;
    let active = true;
    api(`/workspaces/${workspaceId}/forecast`).then(value => { if (active) setForecast(value); })
      .catch(reason => { if (active) setError(reason.message); });
    return () => { active = false; };
  }, [workspaceId, refreshKey, forecastRefreshKey]);

  // Feature search can ask for a tool that normally sits behind a button. Engines keep their
  // plain-language explainer first, exactly like clicking the button.
  useEffect(() => {
    const open = searchTarget?.open;
    if (!open) return;
    if (open === 'monteCarlo' && !showMonteCarlo) setExplainEngine('monteCarlo');
    if (open === 'section43b' && !showSection43b) setExplainEngine('section43b');
    if (open === 'whatIf') setShowSimulator(true);
    if (open === 'inspector') setShowInspector(true);
    if (open === 'dossier') setShowDossier(true);
  }, [searchTarget]);
  // Closing the tool a search opened returns to the full page instead of an empty result.
  const endSearchFor = open => { if (searchTarget?.open === open) onSearchClear?.(); };

  if (!workspaceId) return <section className="outlook-state"><h1>{t("Cash Outlook")}</h1><p>{t("Create a workspace and import records first.")}</p>
    <button type="button" onClick={() => onNavigate?.('setup')}>{t('Open Setup & Import')}</button></section>;
  if (error) return <section className="outlook-state"><h1>{t("Cash Outlook")}</h1><p role="alert">{t(error)}</p>
    <button type="button" onClick={() => { setError(''); setRefreshKey(value => value + 1); }}>{t('Try again')}</button></section>;
  if (!forecast) return <section className="outlook-state" role="status" aria-label={t('Loading forecast')}>
    <h1>{t("Cash Outlook")}</h1><p>{t("Loading forecast…")}</p><div className="outlook-skeleton" aria-hidden="true"><span></span><span></span><span></span></div>
  </section>;
  const { risk } = forecast;
  const events = forecast.daily.flatMap(day => day.events);
  const desk = forecast.cashDesk || {};
  const freshness = desk.dataFreshness || {};
  const issues = desk.unresolvedIssues || { bankRows: [], cashItems: [], totalCount: 0 };
  const bankRows = issues.bankRows || [];
  const cashItems = issues.cashItems || [];
  const reserveDay = forecast.daily.find(day => day.date === risk.firstReserveBreachDate);
  const next30Days = forecast.daily.slice(0, 30);
  const safeToSpendPaise = desk.safeToSpendPaise ?? Math.max(0,
    (next30Days.length ? Math.min(...next30Days.map(day => day.closingCashPaise)) : forecast.openingCashPaise) - forecast.minimumReservePaise);
  const actions = [];
  if (reserveDay) {
    const shortfallPaise = Math.max(0, forecast.minimumReservePaise - reserveDay.closingCashPaise);
    actions.push({ title: `Protect the reserve before ${reserveDay.date}`,
      detail: `Projected cash is ${money(reserveDay.closingCashPaise)} against a ${money(forecast.minimumReservePaise)} reserve.`,
      impact: `Projected reserve gap: ${money(shortfallPaise)}`, page: 'rescue' });
  }
  if (bankRows.length) {
    const amountPaise = bankRows.reduce((sum, row) => sum + (row.amountPaise || 0), 0);
    actions.push({ title: `Review ${bankRows.length} unresolved bank row${bankRows.length === 1 ? '' : 's'}`,
      detail: 'Match the statement to ledger records or record why the remainder is excluded.',
      impact: `Amount awaiting review: ${money(amountPaise)}`, page: 'setup' });
  }
  if (cashItems.length) {
    const amountPaise = cashItems.reduce((sum, item) => sum + (item.amountPaise || 0), 0);
    actions.push({ title: `Resolve ${cashItems.length} cash record issue${cashItems.length === 1 ? '' : 's'}`,
      detail: cashItems.slice(0, 2).map(item => item.externalId || item.counterparty || 'Cash record').join(', '),
      impact: `Cash records involved: ${money(amountPaise)}`, page: 'setup' });
  }
  if (freshness.stale && actions.length < 3) {
    actions.push({ title: 'Refresh cash inputs', detail: `The latest update was ${freshness.staleDays} days ago.`,
      impact: 'Forecast impact is not quantified until the records are refreshed.', page: 'setup' });
  }
  const today = new Intl.DateTimeFormat(locale(), { dateStyle: 'long', timeZone: 'Asia/Kolkata' }).format(new Date());
  const chartData = forecast.daily.slice(0, horizonDays);
  const chartValues = chartData.map(day => day.closingCashPaise);
  // Gradients use the area's own bounding box (data max down to min(data, 0)), so the split sits exactly on zero.
  const chartMax = Math.max(0, ...chartValues);
  const chartMin = Math.min(0, ...chartValues);
  const zeroOffset = chartMax === chartMin ? (chartMax > 0 ? 1 : 0) : chartMax / (chartMax - chartMin);
  const riskTone = risk.firstNegativeDate ? 'critical' : risk.firstReserveBreachDate ? 'warning' : 'ok';
  const riskLabel = { critical: 'Cash goes negative', warning: 'Reserve at risk', ok: 'On track' }[riskTone];
  const shortDate = value => new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`));
  const longDate = value => new Intl.DateTimeFormat(locale(), { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(`${value}T00:00:00Z`));
  const driverName = id => { const match = events.find(event => [event.cashItemId, event.sourceId, event.id].includes(id));
    return match?.description || match?.counterparty || match?.externalId || id; };
  const evidenceLabel = state => state === 'verified' ? 'Verified' : state === 'owner_assumption' ? 'Owner assumption' : 'Scenario';

  return <section className="cash-outlook outlook-workspace">
    <header className="outlook-heading">
      <div>
        <h1>{t('Cash Outlook')}</h1>
        <p>{workspaceName ? `${workspaceName}. ` : ''}{t('Prepared for')} {user?.name || t('your business')}</p>
      </div>
      <div className="outlook-heading-actions no-print">
        {isDemo && onResetDemo && (
          <button type="button" className="secondary" disabled={demoResetBusy} onClick={onResetDemo}>
            {demoResetBusy ? t('Resetting demo…') : t('Reset demo data')}
          </button>
        )}
        <button type="button" onClick={() => onNavigate?.('orders')}>{t('Check a new buyer')}</button>
      </div>
    </header>

    <SectionNav sections={outlookSections} />

    <PageSection id="overview" title="Overview">
    <div className="search-item" data-search-id="outlook-summary">
    <div className={`outlook-risk-note is-${riskTone}`} role={riskTone === 'ok' ? undefined : 'alert'}>
      <span className="outlook-risk-badge">{t(riskLabel)}</span>
      <p>{t(risk.explanation)}</p>
      {riskTone !== 'ok' && <button type="button" className="secondary no-print" onClick={() => onNavigate?.('rescue')}>{t('Open Rescue Planner')}</button>}
    </div>

    <div className="metrics cash-desk-metrics outlook-metrics">
      <div className="card"><small>{t('Safe to spend (next 30 days)')}</small><strong>{t(money(safeToSpendPaise))}</strong><span>{t('Projected low point less the reserve')}</span></div>
      <div className="card"><small>{t('Opening cash at snapshot')}</small><strong>{t(money(forecast.openingCashPaise))}</strong><span>{t('Minimum reserve')}: {t(money(forecast.minimumReservePaise || 0))}</span></div>
      <div className={`card outlook-risk${risk.worstCashPaise < 0 ? ' outlook-risk-negative' : ''}`}><small>{t('Lowest projected balance')}</small><strong>{t(money(risk.worstCashPaise))}</strong><span>{t(risk.worstDate)}. {t('First negative day')}: {t(risk.firstNegativeDate || 'None')}</span></div>
      <div className={`card${risk.firstReserveBreachDate ? ' outlook-risk-warning' : ''}`}><small>{t('Next reserve breach')}</small><strong>{t(risk.firstReserveBreachDate || 'None')}</strong>{reserveDay && <span>{t('Projected cash')}: {t(money(reserveDay.closingCashPaise))}</span>}</div>
    </div>
    </div>

    <section className="chart outlook-chart outlook-forecast-panel" aria-labelledby="outlook-forecast-heading" data-search-id="outlook-forecast">
      <div className="outlook-chart-heading">
        <div><h2 id="outlook-forecast-heading">{t('Daily closing cash forecast')}</h2>
          <p>{t('Today')}: {today}. {t('Cash snapshot')}: {t(desk.snapshotDate || forecast.asOfDate)}</p></div>
        <div className="outlook-chart-controls">
          <div className="horizon-picker no-print" role="group" aria-label="Forecast horizon">
            {[30, 60, 90].map(d => <button key={d} type="button" className={`horizon-btn ${horizonDays === d ? 'active' : ''}`}
              aria-pressed={horizonDays === d} onClick={() => setHorizonDays(d)}>{d} {t('days')}</button>)}
          </div>
        </div>
      </div>
      <div className="outlook-chart-plot" role="img" aria-label={t('Daily closing cash forecast')}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 16, right: 16, left: 4, bottom: 4 }}>
            <defs>
              <linearGradient id="outlookCashFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--outlook-fill-positive)" stopOpacity={0.32} />
                <stop offset={zeroOffset} stopColor="var(--outlook-fill-positive)" stopOpacity={0.06} />
                <stop offset={zeroOffset} stopColor="var(--outlook-danger)" stopOpacity={0.06} />
                <stop offset="1" stopColor="var(--outlook-danger)" stopOpacity={0.26} />
              </linearGradient>
              <linearGradient id="outlookCashStroke" x1="0" y1="0" x2="0" y2="1">
                <stop offset={zeroOffset} stopColor="var(--outlook-accent-bright)" />
                <stop offset={zeroOffset} stopColor="var(--outlook-danger)" />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="var(--outlook-rule)" strokeDasharray="2 4" vertical={false} />
            <XAxis dataKey="date" tickFormatter={shortDate} minTickGap={32} tickLine={false} axisLine={{ stroke: 'var(--outlook-rule-strong)' }} tick={{ fill: 'var(--outlook-muted)' }} />
            <YAxis tickFormatter={compactMoney} width={64} tickLine={false} axisLine={false} tick={{ fill: 'var(--outlook-muted)' }} />
            <ReferenceLine y={0} stroke="var(--outlook-rule-strong)" />
            {!!forecast.minimumReservePaise && <ReferenceLine y={forecast.minimumReservePaise} ifOverflow="extendDomain" stroke="var(--outlook-warning)" strokeDasharray="5 4" strokeWidth={1.5} />}
            {risk.firstNegativeDate && chartData.some(day => day.date === risk.firstNegativeDate) && <ReferenceLine x={risk.firstNegativeDate} stroke="var(--outlook-danger)" strokeDasharray="2 3" />}
            <Tooltip formatter={value => [money(value), t('Closing cash')]} labelFormatter={longDate}
              cursor={{ stroke: 'var(--outlook-rule-strong)' }}
              contentStyle={{ backgroundColor: 'var(--outlook-surface)', borderColor: 'var(--outlook-rule)', borderRadius: 8, color: 'var(--outlook-ink)', fontSize: 13 }}
              labelStyle={{ color: 'var(--outlook-muted)', marginBottom: 4 }} itemStyle={{ color: 'var(--outlook-ink)' }} />
            <Area type="stepAfter" dataKey="closingCashPaise" stroke="url(#outlookCashStroke)" strokeWidth={2}
              fill="url(#outlookCashFill)" fillOpacity={1} name={t('Closing cash')} activeDot={{ r: 4 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="outlook-chart-footer">
        <div className="outlook-chart-key" aria-label={t('Chart key')}>
          <span><i className="outlook-chart-key-cash" aria-hidden="true"></i>{t('Daily closing cash')}</span>
          <span><i className="outlook-chart-key-negative" aria-hidden="true"></i>{t('Below zero')}</span>
          <span><i className="outlook-chart-key-reserve" aria-hidden="true"></i>{t('Minimum reserve')}</span>
        </div>
        <span className="outlook-chart-range">{chartData[0] && `${longDate(chartData[0].date)} – ${longDate(chartData.at(-1).date)}`}</span>
      </div>
      <p className="outlook-note">{t('Spend headroom uses entered expected dates and current records; receipts are not guaranteed.')}</p>
    </section>

    <div className="outlook-split">
      <div className="card cash-desk-actions" aria-labelledby="cash-actions-heading" data-search-id="outlook-actions">
        <div className="outlook-card-heading">
          <h2 id="cash-actions-heading">{t('Prioritized actions')}</h2>
          {!!issues.totalCount && <p className="cash-issue-count" role="status">{t(`${issues.totalCount} unresolved data issue${issues.totalCount === 1 ? '' : 's'}`)}</p>}
        </div>
        {actions.length ? <ol>{actions.slice(0, 3).map((action, index) => <li key={`${action.title}-${index}`}>
          <span className="outlook-action-index" aria-hidden="true">{index + 1}</span>
          <div><strong>{t(action.title)}</strong><p>{t(action.detail)}</p><small>{t(action.impact)}</small></div>
          <button type="button" className="secondary" onClick={() => onNavigate?.(action.page)}>{t('Review')}</button>
        </li>)}</ol> : <p className="outlook-empty">{t('No urgent actions from the current cash inputs.')}</p>}
      </div>
      <section className="card outlook-data-freshness" aria-labelledby="outlook-freshness-heading" data-search-id="outlook-freshness">
        <h2 id="outlook-freshness-heading">{t('Data freshness')}</h2>
        <dl>
          <div><dt>{t('Status')}</dt><dd className={freshness.stale ? 'is-stale' : 'is-current'}>{freshness.stale ? t(`Stale - ${freshness.staleDays} days`) : t('Current')}</dd></div>
          <div><dt>{t('Last updated')}</dt><dd>{freshness.lastUpdatedAt ? new Date(freshness.lastUpdatedAt).toLocaleDateString(locale()) : t('No source update recorded')}</dd></div>
          <div><dt>{t('Last successful Tally sync')}</dt><dd>{freshness.lastSuccessfulSyncAt ? new Date(freshness.lastSuccessfulSyncAt).toLocaleDateString(locale()) : t('No successful Tally sync recorded')}</dd></div>
        </dl>
      </section>
    </div>

    <div className="search-item" data-search-id="capital-health"><CapitalHealthGauge forecast={forecast} /></div>
    </PageSection>

    <PageSection id="analysis" title="Analysis & exports" description="Stress-test the forecast, check statutory exposure, or export it for your CA and Tally.">
    <section className="outlook-tools no-print" aria-label={t('Forecast tools')} data-search-id="outlook-tools">
      <div className="outlook-tools-heading"><h2>{t('Tools and exports')}</h2><p>{t('Open an analysis or export the current forecast.')}</p></div>
      <div className="outlook-tool-list">
        <div className="outlook-tool-group" role="group" aria-label={t('Analysis')}>
          <button type="button" className={showSimulator ? 'is-active' : ''} aria-pressed={showSimulator} onClick={() => setShowSimulator(v => !v)}>{showSimulator ? t('Hide Simulator') : t('What-If Simulator')}</button>
          <button type="button" className={showMonteCarlo ? 'is-active' : ''} aria-pressed={showMonteCarlo} onClick={() => showMonteCarlo ? setShowMonteCarlo(false) : setExplainEngine('monteCarlo')}>{showMonteCarlo ? t('Hide Monte Carlo') : t('Monte Carlo Risk')}</button>
          <button type="button" className={showSection43b ? 'is-active' : ''} aria-pressed={showSection43b} onClick={() => showSection43b ? setShowSection43b(false) : setExplainEngine('section43b')}>{showSection43b ? t('Hide 43B(h)') : t('Section 43B(h) Auditor')}</button>
          <button type="button" onClick={() => setShowInspector(true)}>{t('CS Architecture')}</button>
        </div>
        <div className="outlook-tool-group" role="group" aria-label={t('Exports')}>
          <button type="button" onClick={() => exportToTallyXml(forecast)}>{t('Tally Prime XML')}</button>
          <button type="button" onClick={() => exportForecastToCsv(forecast)}>{t('Export Audit CSV')}</button>
          <button type="button" onClick={() => setShowDossier(true)}>{t('Executive Dossier (A4)')}</button>
        </div>
      </div>
    </section>

    <div className="search-item" data-search-id="monte-carlo">
      {showMonteCarlo && <MonteCarloEngine forecast={forecast} onClose={() => { setShowMonteCarlo(false); endSearchFor('monteCarlo'); }} />}
    </div>
    <div className="search-item" data-search-id="section-43b">
      {showSection43b && <Section43bAuditor forecast={forecast} onClose={() => { setShowSection43b(false); endSearchFor('section43b'); }} />}
    </div>
    <div className="search-item" data-search-id="what-if">
      {showSimulator && <WhatIfSimulator forecast={forecast} onClose={() => { setShowSimulator(false); endSearchFor('whatIf'); }} />}
    </div>
    </PageSection>

    <PageSection id="spending" title="Spending & commitments" description="Check a purchase against your reserve and track what buyers have promised to pay.">
    <div className="search-item" data-search-id="spending-check">
      <SpendingCheck key={`spending-${workspaceId}`} workspaceId={workspaceId} refreshKey={refreshKey}
        businessRole={businessRole} isDemo={isDemo} onNavigate={onNavigate} onDataResolved={() => setForecastRefreshKey(value => value + 1)} />
    </div>
    <div className="search-item" data-search-id="payment-promises">
      <PaymentPromises key={workspaceId} workspaceId={workspaceId} onChanged={() => setRefreshKey(value => value + 1)}
        initialDraft={promiseDraft} onDraftConsumed={onPromiseDraftConsumed} />
    </div>
    </PageSection>

    <PageSection id="schedule" title="Schedule & drivers" description="Every receipt and payment in the forecast, and the ones that pull cash down most.">
    {events.length === 0 && <p className="notice">{t("No future cash movements are scheduled. Add or import records on Setup & Import, and check any data warnings below.")}</p>}
    {events.length > 0 && <div className="card outlook-events" data-search-id="outlook-events"><div className="outlook-card-heading"><h2>{t("Scheduled receipts and payments")}</h2>
      <p>{events.length} {t('records')}</p></div><div className="table-scroll"><table>
      <thead><tr><th>{t("Date")}</th><th>{t("Record")}</th><th>{t("Direction")}</th><th className="num">{t("Amount")}</th><th>{t("Evidence")}</th></tr></thead>
      <tbody>{events.map((event, index) => <tr key={`${event.id}-${index}`}>
        <td className="date">{t(event.date)}</td><td>{event.externalId || event.description || event.counterparty || event.id}</td>
        <td><span className={`outlook-direction is-${event.direction === 'in' ? 'in' : 'out'}`}>{t(event.direction === 'in' ? 'Receipt' : 'Payment')}</span></td>
        <td className={`num is-${event.direction === 'in' ? 'in' : 'out'}`}>{event.direction === 'in' ? '+' : '−'}{t(money(event.amountPaise))}</td>
        <td><span className={`outlook-evidence is-${event.confidenceState || 'scenario'}`}>{t(evidenceLabel(event.confidenceState))}</span></td>
      </tr>)}</tbody>
    </table></div></div>}
    {risk.contributingItems.length > 0 && <div className="card outlook-drivers" data-search-id="outlook-drivers"><h2>{t("Largest outgoing drivers")}</h2><ol>{risk.contributingItems.slice(0, 5).map((item, index) =>
      <li key={`${item.cashItemId}-${index}`}><span className="date">{t(item.date)}</span><span className="name">{item.externalId || driverName(item.cashItemId)}</span><strong>{t(money(item.amountPaise))}</strong></li>)}</ol></div>}
    {forecast.warnings.length > 0 && <div className="card outlook-warnings" data-search-id="outlook-warnings"><h2>{t("Data warnings")}</h2><ul>{forecast.warnings.map((warning, index) => <li key={index}>{t(warning)}</li>)}</ul></div>}
    </PageSection>

    {explainEngine && <EngineExplainer engine={explainEngine} onClose={() => { endSearchFor(explainEngine); setExplainEngine(''); }}
      onAccept={() => { if (explainEngine === 'monteCarlo') setShowMonteCarlo(true); else setShowSection43b(true); setExplainEngine(''); }} />}
    {showDossier && <ExecutiveDossier forecast={forecast} asOfDate={forecast.asOfDate} onClose={() => setShowDossier(false)} />}
    {showInspector && <EngineeringInspector onClose={() => setShowInspector(false)} />}
  </section>;
}
