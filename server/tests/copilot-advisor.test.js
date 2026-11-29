import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { afterAll, afterEach, beforeAll, expect, it, vi } from 'vitest';
import Workspace from '../src/models/Workspace.js';
import CashItem from '../src/models/CashItem.js';
import { answerChat, ADVISOR_SYSTEM_INSTRUCTION, COPILOT_SYSTEM_INSTRUCTION } from '../src/services/ai/copilot.js';
import { runAdvisorTool } from '../src/services/ai/advisorTools.js';
import { resetModelHealth } from '../src/services/ai/llmClient.js';
import { loadDecisionContext } from '../src/services/rescue/decisionContext.js';
import { buildForecast } from '../src/services/finance/forecast.js';

const { generateContentMock } = vi.hoisted(() => ({ generateContentMock: vi.fn() }));
vi.mock('@google/genai', () => ({
  GoogleGenAI: class {
    constructor() { this.models = { generateContent: generateContentMock }; }
  },
}));

let mongo, workspaceId;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  const workspace = await Workspace.create({
    name: 'Advisor fixture', asOfDate: '2026-11-01', openingCashPaise: 10000000, minimumReservePaise: 5000000,
  });
  workspaceId = String(workspace._id);
  await CashItem.create([
    { workspaceId, category: 'receivable', counterparty: 'Acme Traders', sourceSystem: 'manual', amountPaise: 8000000, dueDate: '2026-11-15', expectedDate: '2026-11-20' },
    { workspaceId, category: 'payable', counterparty: 'Steel Supplier', sourceSystem: 'manual', amountPaise: 6000000, dueDate: '2026-11-10', expectedDate: '2026-11-10' },
  ]);
}, 600_000);

afterEach(() => {
  generateContentMock.mockReset();
  vi.unstubAllEnvs();
  resetModelHealth();
});
afterAll(async () => { await mongoose.disconnect(); await mongo?.stop(); });

const session = () => crypto.randomUUID();
const functionCallResponse = (name, args) => ({
  functionCalls: [{ id: `call-${name}`, name, args }],
  candidates: [{ content: { role: 'model', parts: [{ functionCall: { id: `call-${name}`, name, args } }] } }],
});
const lastToolResult = req => req.contents.at(-1).parts[0].functionResponse.response.result;

it('advisor mode lets Gemini call the order engine and answers with its figures', async () => {
  vi.stubEnv('GEMINI_API_KEY', 'test-gemini-key');
  generateContentMock
    .mockResolvedValueOnce({ text: 'order' })
    .mockResolvedValueOnce(functionCallResponse('simulate_new_order', { order_value_rupees: 500000, credit_days: 60 }))
    .mockImplementationOnce(async req => {
      const result = lastToolResult(req);
      return { text: `I would take it only with an advance. Your lowest cash would be ${result.withOrder.lowestCash} on ${result.withOrder.lowestCashDate}.\n- Ask for an advance before buying material.` };
    });
  const before = await CashItem.countDocuments({ workspaceId });
  const answer = await answerChat(workspaceId, { sessionId: session(), message: 'Should I take a 5 lakh order on 60 days credit?' });
  expect(answer.mode).toBe('gemini-rag');
  expect(answer.answerStyle).toBe('advisor');
  expect(answer.toolsUsed).toEqual(['simulate_new_order']);
  expect(answer.reply).toMatch(/I would take it only with an advance\. Your lowest cash would be −?₹/);

  const firstAdvisorCall = generateContentMock.mock.calls[1][0];
  expect(firstAdvisorCall.config.systemInstruction).toBe(ADVISOR_SYSTEM_INSTRUCTION);
  expect(firstAdvisorCall.config.tools[0].functionDeclarations.map(d => d.name)).toContain('simulate_new_order');
  // The tool result goes back as a function response, after the model's own call turn.
  const followUp = generateContentMock.mock.calls[2][0].contents;
  expect(followUp.at(-2).parts[0].functionCall.name).toBe('simulate_new_order');
  expect(lastToolResult(generateContentMock.mock.calls[2][0]).minimumAdvanceToStaySafe).toBeDefined();
  // What-ifs never write to the ledger.
  expect(await CashItem.countDocuments({ workspaceId })).toBe(before);
});

it('rejects an advisor reply with an amount that no tool or record produced', async () => {
  vi.stubEnv('GEMINI_API_KEY', 'test-gemini-key');
  generateContentMock
    .mockResolvedValueOnce({ text: 'order' })
    .mockResolvedValueOnce(functionCallResponse('simulate_new_order', { order_value_rupees: 500000, credit_days: 60 }))
    .mockResolvedValueOnce({ text: 'Take it. You will make a profit of ₹9,87,654.' });
  const answer = await answerChat(workspaceId, { sessionId: session(), message: 'Should I take a 5 lakh order on 60 days credit?' });
  expect(answer.mode).toBe('offline-rag');
  expect(answer.reply).not.toContain('9,87,654');
  // The fallback is the engine result, not a template.
  expect(answer.tool).toBe('simulate_new_order');
});

it('stops offering tools after three rounds and forces an answer', async () => {
  vi.stubEnv('GEMINI_API_KEY', 'test-gemini-key');
  generateContentMock.mockResolvedValueOnce({ text: 'advisory' });
  generateContentMock.mockImplementation(async req => (req.config.tools
    ? functionCallResponse('get_cash_overview', {})
    : { text: 'Keep collecting from Acme Traders before paying optional bills.' }));
  const answer = await answerChat(workspaceId, { sessionId: session(), message: 'What should I focus on this month?' });
  expect(answer.mode).toBe('gemini-rag');
  expect(answer.toolsUsed).toEqual(['get_cash_overview', 'get_cash_overview', 'get_cash_overview']);
  const calls = generateContentMock.mock.calls;
  expect(calls).toHaveLength(5); // intent + 3 tool rounds + final answer
  expect(calls.at(-1)[0].config.tools).toBeUndefined();
});

it('lookup questions use the short factual prompt without tools', async () => {
  vi.stubEnv('GEMINI_API_KEY', 'test-gemini-key');
  generateContentMock
    .mockResolvedValueOnce({ text: 'collections' })
    .mockResolvedValueOnce({ text: 'Acme Traders owes ₹80,000.00, due 2026-11-15.' });
  const answer = await answerChat(workspaceId, { sessionId: session(), message: 'How much does Acme Traders owe?' });
  expect(answer.answerStyle).toBe('lookup');
  expect(answer.mode).toBe('gemini-rag');
  const call = generateContentMock.mock.calls[1][0];
  expect(call.config.systemInstruction).toBe(COPILOT_SYSTEM_INSTRUCTION);
  expect(call.config.tools).toBeUndefined();
});

it('without Gemini, an order question is answered by the order engine', async () => {
  vi.stubEnv('GEMINI_API_KEY', '');
  const answer = await answerChat(workspaceId, { sessionId: session(), message: 'Should I take an order worth 5 lakh with 60 days credit?' });
  expect(answer.mode).toBe('offline-rag');
  expect(answer.tool).toBe('simulate_new_order');
  expect(answer.reply).toMatch(/lowest cash would be/);
  expect(answer.reply).toMatch(/upfront|No advance alone/);
  expect(answer.reply).toMatch(/I assumed order costs/); // no cost given, so the assumption is disclosed
});

it('without Gemini, a customer delay question is answered by the shock engine', async () => {
  vi.stubEnv('GEMINI_API_KEY', '');
  const answer = await answerChat(workspaceId, { sessionId: session(), message: 'What if Acme Traders pays 30 days late?' });
  expect(answer.tool).toBe('simulate_payment_delay');
  expect(answer.reply).toContain('If Acme Traders pays 30 days late');
});

it('advisor tools validate inputs and fail softly', async () => {
  const context = await loadDecisionContext(workspaceId);
  expect(runAdvisorTool('drop_database', {}, context, buildForecast).error).toMatch(/Unknown tool/);
  expect(runAdvisorTool('simulate_new_order', { order_value_rupees: -5 }, context, buildForecast).error).toBeDefined();
  const delay = runAdvisorTool('simulate_payment_delay', { customer: 'Nobody Ltd' }, context, buildForecast);
  expect(delay.error).toMatch(/not found/);
  expect(delay.customersWithOpenInvoices).toContain('Acme Traders');
  const receivables = runAdvisorTool('list_receivables', {}, context, buildForecast);
  expect(receivables.items[0]).toMatchObject({ counterparty: 'Acme Traders', outstanding: '₹80,000.00' });
  const overview = runAdvisorTool('get_cash_overview', {}, context, buildForecast);
  expect(overview.cashInBank).toBe('₹1,00,000.00');
  expect(overview.largestPaymentsNext30Days[0].to).toBe('Steel Supplier');
});

it('falls back to the backup model when the primary model is overloaded', async () => {
  vi.stubEnv('GEMINI_API_KEY', 'test-gemini-key');
  vi.stubEnv('GEMINI_MODEL', 'gemini-3.5-flash');
  const overloaded = () => Promise.reject(Object.assign(new Error('This model is currently experiencing high demand.'), { status: 503 }));
  generateContentMock.mockImplementation(req => (req.model === 'gemini-3.5-flash'
    ? overloaded()
    : Promise.resolve({ text: req.config.systemInstruction ? 'Acme Traders owes ₹80,000.00.' : 'collections' })));
  const answer = await answerChat(workspaceId, { sessionId: session(), message: 'How much does Acme Traders owe?' });
  expect(answer.mode).toBe('gemini-rag');
  expect(answer.model).toBe('gemini-2.5-flash');
  const backupCall = generateContentMock.mock.calls.find(([req]) => req.model === 'gemini-2.5-flash')[0];
  // Thinking settings are translated for the 2.x model family.
  expect(backupCall.config.thinkingConfig).toEqual({ thinkingBudget: 0 });
});

it('does not fall back on errors that another model cannot fix', async () => {
  vi.stubEnv('GEMINI_API_KEY', 'test-gemini-key');
  generateContentMock.mockRejectedValue(Object.assign(new Error('API key not valid'), { status: 400 }));
  const answer = await answerChat(workspaceId, { sessionId: session(), message: 'How much does Acme Traders owe?' });
  expect(answer.mode).toBe('offline-rag');
  expect(generateContentMock.mock.calls.every(([req]) => req.model !== 'gemini-2.5-flash')).toBe(true);
});

it('answers greetings instantly with a cash snapshot and no Gemini call or sources', async () => {
  vi.stubEnv('GEMINI_API_KEY', 'test-gemini-key');
  for (const message of ['Hi', 'Hello!', 'namaste ji', 'Thanks']) {
    const answer = await answerChat(workspaceId, { sessionId: session(), message });
    expect(answer.tool).toBe('greeting');
    expect(answer.sources).toEqual([]);
    expect(answer.reply).toContain('Cash is ₹1,00,000.00 today');
    expect(answer.reply).toContain('What if Acme Traders pays 30 days late?');
  }
  expect(generateContentMock).not.toHaveBeenCalled();
  // A greeting followed by a real question is not small talk.
  expect((await answerChat(workspaceId, { sessionId: session(), message: 'hi, who owes me money?' })).tool).not.toBe('greeting');
});

it('treats "how much debt can I have" as advice and answers with the spare room', async () => {
  vi.stubEnv('GEMINI_API_KEY', '');
  const answer = await answerChat(workspaceId, { sessionId: session(), message: 'What is the minimum debt i can have' });
  expect(answer.answerStyle).toBe('advisor');
  expect(answer.reply).toMatch(/room|reserve/);
  expect(answer.reply).not.toMatch(/^Cash first turns negative/);
});

it('moves on to the backup model when the primary hangs, and skips the hung model next time', async () => {
  vi.stubEnv('GEMINI_API_KEY', 'test-gemini-key');
  vi.stubEnv('GEMINI_MODEL', 'gemini-3.5-flash');
  generateContentMock.mockImplementation(req => (req.model === 'gemini-3.5-flash'
    ? new Promise(() => {}) // hangs, like the live outage
    : Promise.resolve({ text: req.config.systemInstruction ? 'Acme Traders owes ₹80,000.00.' : 'collections' })));
  const first = await answerChat(workspaceId, { sessionId: session(), message: 'How much does Acme Traders owe?' });
  expect(first.mode).toBe('gemini-rag');
  expect(first.model).toBe('gemini-2.5-flash');

  generateContentMock.mockClear();
  const second = await answerChat(workspaceId, { sessionId: session(), message: 'How much does Acme Traders owe?' });
  expect(second.model).toBe('gemini-2.5-flash');
  // The hung model is in cooldown, so no call waits on it.
  expect(generateContentMock.mock.calls.map(([req]) => req.model)).not.toContain('gemini-3.5-flash');
}, 20000);
