// Feature search registry. Each entry points at a page and, optionally, at an element
// marked with `data-search-id` on that page. `open` asks the page to reveal a tool that is
// hidden behind a button (Monte Carlo, Section 43B(h), the What-If simulator, ...).
import { t } from '../i18n/index.js';

export const searchEntries = [
  // Cash Outlook (Dashboard)
  { id: 'outlook-summary', page: 'outlook', section: 'Overview', title: 'Cash summary', description: 'Safe to spend, opening cash, lowest balance and next reserve breach', keywords: ['safe to spend', 'balance', 'reserve', 'metrics', 'risk'] },
  { id: 'outlook-forecast', page: 'outlook', section: 'Overview', title: 'Daily cash forecast chart', description: '30, 60 or 90 day closing cash projection', keywords: ['chart', 'graph', 'forecast', 'projection', '90 days'] },
  { id: 'outlook-actions', page: 'outlook', section: 'Overview', title: 'Prioritized actions', description: 'What to fix first to protect cash', keywords: ['todo', 'next steps', 'actions', 'priority'] },
  { id: 'outlook-freshness', page: 'outlook', section: 'Overview', title: 'Data freshness', description: 'When records and Tally were last updated', keywords: ['stale', 'updated', 'sync status', 'last updated'] },
  { id: 'capital-health', page: 'outlook', section: 'Overview', title: 'Capital health scorecard', description: 'Overall liquidity score and what drags it down', keywords: ['score', 'gauge', 'health', 'liquidity'] },
  { id: 'outlook-tools', page: 'outlook', section: 'Analysis', title: 'Tools and exports', description: 'Open an analysis or export the current forecast', keywords: ['tools', 'export', 'download'] },
  { id: 'monte-carlo', page: 'outlook', section: 'Analysis', open: 'monteCarlo', title: 'Monte Carlo risk engine', description: '1,000 simulated cash futures and the chance of a shortfall', keywords: ['monte carlo', 'simulation', 'probability', 'risk engine', 'iterations'] },
  { id: 'section-43b', page: 'outlook', section: 'Analysis', open: 'section43b', title: 'Section 43B(h) auditor', description: 'MSME supplier payments past the statutory limit', keywords: ['43b', '43b(h)', 'msme', 'msmed', 'tax', 'statutory', '45 days'] },
  { id: 'what-if', page: 'outlook', section: 'Analysis', open: 'whatIf', title: 'What-If simulator', description: 'Stress the forecast with delays and cuts', keywords: ['what if', 'stress', 'scenario', 'simulator', 'sandbox'] },
  { id: 'outlook-tools', key: 'cs-architecture', page: 'outlook', section: 'Analysis', open: 'inspector', title: 'CS architecture', description: 'Algorithms, complexity and engine benchmarks', keywords: ['architecture', 'algorithm', 'complexity', 'benchmark', 'engineering'] },
  { id: 'outlook-tools', key: 'executive-dossier', page: 'outlook', section: 'Analysis', open: 'dossier', title: 'Executive dossier (A4)', description: 'Printable working capital summary for a CA or lender', keywords: ['dossier', 'pdf', 'print', 'report', 'lender', 'ca'] },
  { id: 'outlook-tools', key: 'tally-export', page: 'outlook', section: 'Analysis', title: 'Tally Prime XML export', description: 'Export the forecast for Tally', keywords: ['tally', 'xml', 'export'] },
  { id: 'outlook-tools', key: 'audit-csv', page: 'outlook', section: 'Analysis', title: 'Audit CSV export', description: 'Download the forecast as CSV', keywords: ['csv', 'audit', 'export', 'download'] },
  { id: 'spending-check', page: 'outlook', section: 'Spending & commitments', title: 'How much can I spend?', description: 'Reserve-aware check before a purchase', keywords: ['spend', 'spending', 'purchase', 'afford'] },
  { id: 'payment-promises', page: 'outlook', section: 'Spending & commitments', title: 'Payment promises', description: 'Buyer promises to pay and their status', keywords: ['promise', 'buyer', 'commitment', 'ptp'] },
  { id: 'outlook-events', page: 'outlook', section: 'Schedule & drivers', title: 'Scheduled receipts and payments', description: 'Every expected inflow and outflow', keywords: ['events', 'receipts', 'payments', 'schedule', 'table'] },
  { id: 'outlook-drivers', page: 'outlook', section: 'Schedule & drivers', title: 'Largest outgoing drivers', description: 'The payments that pull cash down most', keywords: ['drivers', 'outflow', 'biggest payments'] },
  { id: 'outlook-warnings', page: 'outlook', section: 'Schedule & drivers', title: 'Data warnings', description: 'Records that need dates or verification', keywords: ['warnings', 'issues', 'errors'] },

  // Setup & Import
  { id: 'setup-workspace', page: 'setup', section: 'Workspace', title: 'Business profile and cash snapshot', description: 'Business name, GSTIN, opening cash and minimum reserve', keywords: ['workspace', 'business', 'gstin', 'opening cash', 'reserve', 'profile'] },
  { id: 'business-access', page: 'setup', section: 'Workspace', title: 'Business access', description: 'Invite an accountant and manage integration credentials', keywords: ['access', 'invite', 'accountant', 'users', 'credentials', 'api key'] },
  { id: 'setup-import', page: 'setup', section: 'Data & imports', title: 'Import records', description: 'Upload CSV, Excel, Tally XML or JSON and review rows', keywords: ['import', 'upload', 'csv', 'xlsx', 'excel', 'json', 'xml', 'mapping', 'templates'] },
  { id: 'manual-records', page: 'setup', section: 'Data & imports', title: 'Manual cash items', description: 'Add or edit invoices, bills and monthly expenses', keywords: ['manual', 'records', 'invoice', 'bill', 'expense', 'monthly expenses'] },
  { id: 'bank-reconciliation', page: 'setup', section: 'Data & imports', title: 'Bank reconciliation', description: 'Match bank receipts to invoices', keywords: ['bank', 'statement', 'reconcile', 'match', 'receipts'] },
  { id: 'telegram', page: 'setup', section: 'Connections & security', title: 'Telegram connect', description: 'Ask about your cash records from Telegram', keywords: ['telegram', 'bot', 'chat', 'rag', 'remote', 'link'] },
  { id: 'trust-center', page: 'setup', section: 'Connections & security', title: 'Account security', description: 'Password, recovery codes and change history', keywords: ['security', 'password', 'recovery codes', 'history', 'trust', 'audit log'] },

  // Operations
  { id: 'automation-hub', page: 'operations', section: 'Automation', title: 'Automation hub', description: 'Scheduled Tally sync and statutory reminders', keywords: ['automation', 'schedule', 'drip', 'reminders', 'cron'] },
  { id: 'proactive-collections', page: 'operations', section: 'Automation', title: 'Proactive collections', description: 'Follow-up drafts for overdue buyers', keywords: ['collections', 'follow up', 'overdue', 'reminder', 'dunning'] },
  { id: 'tally-connection', page: 'operations', section: 'Tally integration', title: 'Tally connection', description: 'Enroll a sync device and download the agent', keywords: ['tally', 'device', 'agent', 'enroll', 'token', 'consent'] },
  { id: 'tally-sync', page: 'operations', section: 'Tally integration', title: 'Tally sync queue', description: 'Review changes coming from Tally', keywords: ['tally', 'sync', 'queue', 'changes'] },
  { id: 'payment-timing', page: 'operations', section: 'Collections', title: 'Payment timing suggestion', description: 'Expected date based on a buyer’s past payments', keywords: ['timing', 'expected date', 'late', 'suggestion'] },
  { id: 'buyer-reliability', page: 'operations', section: 'Collections', title: 'Buyer payment reliability', description: 'Score a buyer by GSTIN', keywords: ['reliability', 'score', 'gstin', 'buyer', 'credit'] },
  { id: 'early-collection', page: 'operations', section: 'Collections', title: 'Early collection draft', description: 'Discount offer, Razorpay link and WhatsApp message', keywords: ['early', 'discount', 'razorpay', 'whatsapp', 'payment link', 'offer'] },

  // Action Center
  { id: 'action-briefing', page: 'actions', section: 'Briefing', title: 'Action Center briefing', description: 'Today’s next steps across cash, invoices and stock', keywords: ['action center', 'briefing', 'today', 'alerts'] },
  { id: 'stock-watch', page: 'actions', section: 'Stock', title: 'Stock watchlist', description: 'Inventory levels and reorder points', keywords: ['stock', 'inventory', 'reorder', 'sku'] },
  { id: 'whatsapp-capture', page: 'actions', section: 'Messages & collections', title: 'WhatsApp capture inbox', description: 'Orders and payment promises captured from WhatsApp', keywords: ['whatsapp', 'capture', 'message', 'inbox'] },
  { id: 'action-collections', page: 'actions', section: 'Messages & collections', title: 'Collection follow-ups', description: 'Follow-up drafts for buyers', keywords: ['collections', 'follow up'] },
  { id: 'procurement', page: 'actions', section: 'Procurement & delivery', title: 'Supplier procurement', description: 'Purchases linked to stock and cash', keywords: ['procurement', 'purchase', 'supplier', 'po'] },
  { id: 'fulfillment', page: 'actions', section: 'Procurement & delivery', title: 'Delivery and collection', description: 'Confirm dispatch, invoice and collect', keywords: ['delivery', 'dispatch', 'fulfillment', 'fulfilment'] },

  // Single-tool pages
  { page: 'rescue', key: 'page-rescue', title: 'Rescue Planner', description: 'Find practical ways through a shortfall', keywords: ['rescue', 'shortfall', 'plan', 'pareto'] },
  { page: 'shock', key: 'page-shock', title: 'Cash Shock Lab', description: 'Test payment delays against your reserve', keywords: ['shock', 'delay', 'stress test'] },
  { page: 'orders', key: 'page-orders', title: 'New Order Analyzer', description: 'Test a buyer or order before committing', keywords: ['order', 'buyer search', 'new buyer', 'opportunity'] },
  { page: 'copilot', key: 'page-copilot', title: 'Cash Copilot (RAG assistant)', description: 'Ask questions about your cash records', keywords: ['copilot', 'assistant', 'rag', 'ask', 'chat', 'ai'] },
].map(entry => ({ ...entry, key: entry.key || entry.id }));

export const suggestedKeys = ['telegram', 'monte-carlo', 'bank-reconciliation', 'section-43b', 'setup-import'];

const normalize = value => String(value || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');

// Every word typed must appear somewhere; titles weigh more than keywords and descriptions.
export function searchFeatures(query, entries = searchEntries) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const scored = [];
  for (const entry of entries) {
    const title = normalize(`${entry.title} ${t(entry.title)}`);
    const keywords = normalize(entry.keywords.join(' '));
    const rest = normalize(`${entry.description} ${t(entry.description)} ${entry.section || ''}`);
    let score = 0;
    let matched = true;
    for (const word of words) {
      if (title.startsWith(word)) score += 6;
      else if (title.includes(` ${word}`)) score += 5;
      else if (title.includes(word)) score += 4;
      else if (keywords.includes(word)) score += 3;
      else if (rest.includes(word)) score += 1;
      else { matched = false; break; }
    }
    if (matched) scored.push({ entry, score });
  }
  return scored.sort((a, b) => b.score - a.score).map(item => item.entry).slice(0, 12);
}
