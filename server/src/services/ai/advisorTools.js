// Read-only tools the advisor model can call. Each wraps an existing finance
// engine, so Gemini reasons over exact figures instead of doing its own maths.
// Nothing here writes to the database: every scenario is hypothetical.

import { analyzeNewOrder } from '../orders/analyze.js';
import { analyzeShock } from '../finance/shock.js';
import { analyzeRescue } from '../rescue/analyze.js';
import { addDays } from '../rescue/dates.js';
import { runForecast, summarize } from '../rescue/validation.js';
import { money } from './knowledgeIndexer.js';

const DEFAULT_COST_SHARE = 0.7;
const DEFAULT_COST_DAYS = 7;
const outstanding = item => item.amountPaise - (item.settledPaise || 0);
const isOpen = item => !['paid', 'cancelled'].includes(item.status) && outstanding(item) > 0;
const toPaise = rupees => Math.round(Number(rupees) * 100);
const daysBetween = (a, b) => Math.round((Date.parse(`${a}T00:00:00Z`) - Date.parse(`${b}T00:00:00Z`)) / 86400000);

function overview(context, buildForecast) {
  const reserve = context.minimumReservePaise || 0;
  const forecast = runForecast(buildForecast, context);
  const summary = summarize(forecast, reserve);
  const weeklyLows = [];
  for (let i = 0; i < summary.daily.length; i += 7) {
    const week = summary.daily.slice(i, i + 7);
    const low = week.reduce((a, b) => (b.closingCashPaise < a.closingCashPaise ? b : a));
    weeklyLows.push({ weekStarting: week[0].date, lowestCash: money(low.closingCashPaise), belowReserve: low.closingCashPaise < reserve });
  }
  const in30 = addDays(context.asOfDate, 30);
  const upcoming = (context.cashItems || []).filter(item => isOpen(item) && item.category !== 'receivable')
    .filter(item => (item.expectedDate || item.dueDate) && (item.expectedDate || item.dueDate) <= in30)
    .sort((a, b) => outstanding(b) - outstanding(a)).slice(0, 5)
    .map(item => ({ to: item.counterparty, amount: money(outstanding(item)), date: item.expectedDate || item.dueDate, mandatory: item.mandatory === true }));
  return {
    asOfDate: context.asOfDate,
    cashInBank: money(context.openingCashPaise || 0),
    safetyReserve: money(reserve),
    lowestCash90Days: money(summary.worstCashPaise),
    lowestCashDate: summary.worstDate,
    firstNegativeDate: summary.firstNegativeDate,
    firstReserveBreachDate: summary.firstReserveBreachDate,
    weeklyLows: weeklyLows.slice(0, 13),
    largestPaymentsNext30Days: upcoming,
  };
}

function listItems(context, category, { onlyOverdue = false } = {}) {
  const rows = (context.cashItems || []).filter(item => item.category === category && isOpen(item))
    .map(item => ({
      counterparty: item.counterparty,
      reference: item.externalId || null,
      outstanding: money(outstanding(item)),
      dueDate: item.dueDate || null,
      expectedDate: item.expectedDate || null,
      daysOverdue: item.dueDate && item.dueDate < context.asOfDate ? daysBetween(context.asOfDate, item.dueDate) : 0,
      ...(category === 'payable' ? { negotiable: item.negotiable === true, mandatory: item.mandatory === true } : {}),
      _paise: outstanding(item),
    }))
    .filter(row => !onlyOverdue || row.daysOverdue > 0)
    .sort((a, b) => b._paise - a._paise);
  const total = rows.reduce((sum, row) => sum + row._paise, 0);
  return { count: rows.length, total: money(total), items: rows.slice(0, 10).map(({ _paise, ...row }) => row) };
}

function simulateOrder(context, buildForecast, args) {
  const orderValuePaise = toPaise(args.order_value_rupees);
  if (!(orderValuePaise > 0)) return { error: 'order_value_rupees must be a positive number' };
  const creditDays = Math.min(Math.max(Math.round(args.credit_days ?? 45), 1), 365);
  const advancePct = Math.min(Math.max(Number(args.advance_percent ?? 0), 0), 100);
  const costGiven = args.cost_rupees !== undefined && args.cost_rupees !== null;
  const costPaise = costGiven ? toPaise(args.cost_rupees) : Math.round(orderValuePaise * DEFAULT_COST_SHARE);
  const costDays = Math.min(Math.max(Math.round(args.cost_paid_in_days ?? DEFAULT_COST_DAYS), 1), 365);
  const order = {
    label: 'Chat what-if order',
    orderValuePaise,
    advancePaise: Math.round((orderValuePaise * advancePct) / 100),
    advanceDate: addDays(context.asOfDate, 1),
    finalCollectionDate: addDays(context.asOfDate, creditDays),
    costLines: costPaise > 0 ? [{ description: 'Order costs', amountPaise: costPaise, paymentDate: addDays(context.asOfDate, costDays) }] : [],
    delayedCollectionDays: 30,
  };
  const result = analyzeNewOrder(context, order, buildForecast);
  const reserve = result.minimumReservePaise;
  const minimum = result.minimumAdvance;
  return {
    assumptions: [
      `Order value ${money(orderValuePaise)}, ${advancePct}% advance tomorrow, balance paid in ${creditDays} days (${order.finalCollectionDate}).`,
      costGiven
        ? `Order costs ${money(costPaise)} paid in ${costDays} days.`
        : `The owner did not give order costs, so costs were ASSUMED to be ${money(costPaise)} (70% of order value) paid in ${costDays} days. Ask the owner for the real cost.`,
    ],
    costs: { amount: money(costPaise), paidOn: addDays(context.asOfDate, costDays), assumed: !costGiven },
    safetyReserve: money(reserve),
    withoutOrder: {
      lowestCash: money(result.baseline.worstCashPaise),
      lowestCashDate: result.baseline.worstDate,
      alreadyBelowReserveFrom: result.baseline.firstReserveBreachDate,
    },
    withOrder: {
      lowestCash: money(result.withOrder.worstCashPaise),
      lowestCashDate: result.withOrder.worstDate,
      staysAboveReserve: result.withOrder.maintainsReserve,
      firstNewReserveBreachDate: result.withOrder.firstNewBreachDate,
      extraCashNeededAtPeak: money(result.withOrder.maxIncrementalCashRequirementPaise),
    },
    minimumAdvanceToStaySafe: minimum.possible
      ? { amount: money(minimum.amountPaise), percentOfOrder: Math.ceil((minimum.amountPaise / orderValuePaise) * 100) }
      : { possible: false, reason: minimum.message },
    ifCustomerPays30DaysLate: result.delayedCustomerScenario ? {
      lowestCash: money(result.delayedCustomerScenario.worstCashPaise),
      lowestCashDate: result.delayedCustomerScenario.worstDate,
      staysAboveReserve: result.delayedCustomerScenario.maintainsReserve,
    } : null,
    warnings: result.warnings.slice(0, 3),
  };
}

function simulateDelay(context, buildForecast, args) {
  const allowed = [7, 15, 30];
  const requested = Math.round(Number(args.delay_days ?? 15));
  const delayDays = allowed.reduce((best, d) => (Math.abs(d - requested) < Math.abs(best - requested) ? d : best), 15);
  const wanted = String(args.customer || '').trim().toLowerCase();
  const customers = [...new Set((context.cashItems || []).filter(i => i.category === 'receivable' && isOpen(i)).map(i => i.counterparty))];
  const customer = customers.find(c => c.toLowerCase() === wanted) || customers.find(c => wanted && c.toLowerCase().includes(wanted));
  if (!customer) return { error: 'Customer not found among open receivables', customersWithOpenInvoices: customers.slice(0, 10) };
  let result;
  try {
    result = analyzeShock(context, { counterparty: customer, delayDays }, buildForecast);
  } catch (error) {
    return { error: error.message, customersWithDatedInvoices: customers.slice(0, 10) };
  }
  return {
    customer,
    delayDays,
    ...(delayDays !== requested ? { note: `Simulated the nearest supported delay (${delayDays} days).` } : {}),
    safetyReserve: money(result.minimumReservePaise),
    beforeDelay: { lowestCash: money(result.baseline.worstCashPaise), lowestCashDate: result.baseline.worstDate, daysBelowReserve: result.baseline.breachDays },
    afterDelay: {
      lowestCash: money(result.stressed.worstCashPaise),
      lowestCashDate: result.stressed.worstDate,
      daysBelowReserve: result.stressed.breachDays,
      firstReserveBreachDate: result.stressed.firstReserveBreachDate,
      biggestGapBelowReserve: money(result.stressed.peakGapPaise),
    },
    paymentsMoved: result.movedReceipts.slice(0, 5).map(r => ({ invoice: r.externalId, amount: money(r.amountPaise), from: r.fromDate, to: r.toDate })),
    warnings: result.warnings.slice(0, 3),
  };
}

function rescueOptions(context, buildForecast) {
  const result = analyzeRescue(context, { objective: 'minimum_reserve', maxCandidates: 12, maxPlans: 3 }, buildForecast);
  const byId = new Map((context.cashItems || []).map(item => [String(item.id ?? item._id), item]));
  const describe = plan => ({
    fullyFixesShortfall: plan.fullyFeasible,
    lowestCashAfter: money(plan.worstCashPaiseAfter ?? plan.worstCashPaise ?? 0),
    knownCost: money(plan.knownActionCostPaise || 0),
    hasUnknownCosts: plan.containsUnknownCosts,
    actions: plan.actions.map(action => ({
      action: { accelerate_collection: 'Collect early', defer_payable: 'Defer supplier payment', delay_expense: 'Delay expense' }[action.type] || action.type,
      with: byId.get(String(action.cashItemId))?.counterparty || action.externalId,
      amount: money(action.amountPaise),
      from: action.fromDate,
      to: action.toDate,
    })),
  });
  return {
    baselineLowestCash: money(result.baseline.worstCashPaise),
    safetyReserve: money(result.minimumReservePaise),
    message: result.message || null,
    plans: result.plans.map(describe),
    partialOptions: result.partialMitigations.map(describe),
    note: 'Plans only work if the other party agrees. Search covers actions marked negotiable or with early-collection limits in the ledger.',
  };
}

const NUMBER = { type: 'number' };

export const ADVISOR_TOOLS = [
  {
    name: 'get_cash_overview',
    description: 'Current cash, safety reserve, lowest cash in the next 90 days, week-by-week lowest balances, and the largest payments due in the next 30 days.',
    parameters: { type: 'object', properties: {} },
    run: (context, buildForecast) => overview(context, buildForecast),
  },
  {
    name: 'list_receivables',
    description: 'Open customer invoices (who owes the business money), largest first, with due dates and days overdue.',
    parameters: { type: 'object', properties: { only_overdue: { type: 'boolean', description: 'Only return overdue invoices.' } } },
    run: (context, _bf, args) => listItems(context, 'receivable', { onlyOverdue: args.only_overdue === true }),
  },
  {
    name: 'list_payables',
    description: 'Open supplier bills the business must pay, largest first, with due dates and whether they are negotiable.',
    parameters: { type: 'object', properties: {} },
    run: context => listItems(context, 'payable'),
  },
  {
    name: 'simulate_new_order',
    description: 'What-if: effect of accepting a new customer order on the 90-day cash forecast, the minimum advance needed to stay above the safety reserve, and what happens if the customer pays 30 days late. Hypothetical only.',
    parameters: {
      type: 'object',
      properties: {
        order_value_rupees: { ...NUMBER, description: 'Total order value in rupees, e.g. 500000 for 5 lakh.' },
        advance_percent: { ...NUMBER, description: 'Advance the customer pays upfront, 0-100. Default 0.' },
        credit_days: { ...NUMBER, description: 'Days until the customer pays the balance. Default 45.' },
        cost_rupees: { ...NUMBER, description: 'Cost to fulfil the order (materials, labour) in rupees, if the owner said it.' },
        cost_paid_in_days: { ...NUMBER, description: 'Days until those costs are paid. Default 7.' },
      },
      required: ['order_value_rupees'],
    },
    run: (context, buildForecast, args) => simulateOrder(context, buildForecast, args),
  },
  {
    name: 'simulate_payment_delay',
    description: 'What-if: effect on cash if one customer pays their open invoices late. Supports 7, 15 or 30 days. Hypothetical only.',
    parameters: {
      type: 'object',
      properties: {
        customer: { type: 'string', description: 'Customer name as it appears in the ledger.' },
        delay_days: { ...NUMBER, description: 'Days of delay: 7, 15 or 30.' },
      },
      required: ['customer'],
    },
    run: (context, buildForecast, args) => simulateDelay(context, buildForecast, args),
  },
  {
    name: 'find_rescue_options',
    description: 'Ways to stay above the safety reserve: collecting invoices early, deferring negotiable supplier bills or delaying discretionary expenses, ranked by cost.',
    parameters: { type: 'object', properties: {} },
    run: (context, buildForecast) => rescueOptions(context, buildForecast),
  },
];

export function runAdvisorTool(name, args, context, buildForecast) {
  const tool = ADVISOR_TOOLS.find(t => t.name === name);
  if (!tool) return { error: `Unknown tool ${name}` };
  try {
    return tool.run(context, buildForecast, args || {});
  } catch (error) {
    return { error: String(error?.message || 'Tool failed').slice(0, 300) };
  }
}

export const advisorFunctionDeclarations = ADVISOR_TOOLS.map(({ name, description, parameters }) => ({ name, description, parametersJsonSchema: parameters }));
