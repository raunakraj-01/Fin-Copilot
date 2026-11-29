import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { parseUpload, suggestMapping } from '../src/services/imports/parse.js';
import { normalizeRows } from '../src/services/imports/normalize.js';
import { parseInrPaise } from '../src/utils/money.js';
import { isDateOnly, normalizeIndianDate } from '../src/utils/dates.js';

describe('fixture import', () => {
  it('maps the supplied CSVs into valid integer-paise items', async () => {
    for (const [name, kind, count] of [['receivables.csv', 'receivables', 2], ['payables.csv', 'payables', 3]]) {
      const buffer = await readFile(new URL(`../../fixtures/${name}`, import.meta.url));
      const parsed = await parseUpload({ originalname: name, buffer });
      const rows = normalizeRows(parsed.rawRows, suggestMapping(parsed.headers), kind, 'csv');
      expect(rows).toHaveLength(count);
      expect(rows.every(row => row.state === 'accepted')).toBe(true);
      expect(rows[0].item.amountPaise).toBe(kind === 'receivables' ? 40_000_000 : 30_000_000);
    }
  });

  it('rejects impossible dates and settlement above face value', () => {
    expect(isDateOnly('2026-02-30')).toBe(false);
    expect(parseInrPaise('₹1,20,000')).toBe(12_000_000);
    const rows = normalizeRows([{ rowNumber: 2, values: { ID: 'A', Party: 'Customer', Amount: '100', Settled: '101', Due: '2026-02-30', Expected: '' } }],
      { externalId: 'ID', counterparty: 'Party', amountInr: 'Amount', settledInr: 'Settled', dueDate: 'Due', expectedDate: 'Expected' }, 'receivables', 'csv');
    expect(rows[0].state).toBe('rejected');
    expect(rows[0].issues.map(issue => issue.code)).toContain('INVALID_BALANCE');
    expect(rows[0].issues.map(issue => issue.code)).toContain('INVALID_DATE');
  });

  it('reads an XLSX sheet with the same mapping path', async () => {
    const buffer = await readFile(new URL('./fixtures/receivables.xlsx', import.meta.url));
    const parsed = await parseUpload({ originalname: 'test.xlsx', buffer });
    const rows = normalizeRows(parsed.rawRows, suggestMapping(parsed.headers), 'receivables', 'excel');
    expect(parsed.type).toBe('xlsx');
    expect(rows[0].state).toBe('accepted');
    expect(rows[0].item.amountPaise).toBe(12_000_000);
  });

  it('reads a JSON ledger file and auto-maps camelCase fields', async () => {
    const buffer = Buffer.from(JSON.stringify([
      { externalId: 'INV-JSON-1', counterparty: 'Json Buyer', amountInr: 2500, dueDate: '2026-12-01', expectedDate: '2026-12-05' },
    ]));
    const parsed = await parseUpload({ originalname: 'receivables.json', buffer });
    const rows = normalizeRows(parsed.rawRows, suggestMapping(parsed.headers), 'receivables', 'csv');
    expect(parsed.type).toBe('json');
    expect(rows[0].state).toBe('accepted');
    expect(rows[0].item.amountPaise).toBe(250_000);
  });

  it('normalizes unambiguous and DMY Indian dates, detects banner-offset headers, and supports expected-date fallback', async () => {
    expect(normalizeIndianDate('15-Nov-2026')).toBe('2026-11-15');
    expect(normalizeIndianDate('25/11/2026')).toBe('2026-11-25');
    expect(normalizeIndianDate('03/11/2026')).toBe(null); // ambiguous without explicit DMY
    expect(normalizeIndianDate('03/11/2026', { dateFormat: 'dmy' })).toBe('2026-11-03');
    expect(normalizeIndianDate('31/02/2026', { dateFormat: 'dmy' })).toBe(null);

    const messyCsv = Buffer.from([
      'Company: Alpha Engineering,,,,',
      'Statement Period: Nov 2026,,,,',
      ',,,,',
      'Txn Date,Description,Ref No.,Credit,Debit',
      '05-Nov-2026,NEFT Sunrise INV-99,UTR991,45000,',
      '18/11/2026,RTGS Vendor X,UTR992,,12000',
    ].join('\n'));
    const parsed = await parseUpload({ originalname: 'sbi-statement.csv', buffer: messyCsv });
    expect(parsed.headers).toEqual(['Txn Date', 'Description', 'Ref No.', 'Credit', 'Debit']);
    expect(parsed.rawRows).toHaveLength(2);
    expect(parsed.rawRows[0].rowNumber).toBe(4);

    const rows = normalizeRows(
      [{ rowNumber: 2, values: { ID: 'INV-10', Party: 'Kiran Mills', Amount: '1000', Due: '04/12/2026', Expected: '' } }],
      { externalId: 'ID', counterparty: 'Party', amountInr: 'Amount', dueDate: 'Due', expectedDate: 'Expected' },
      'receivables',
      'csv',
      { dateFormat: 'dmy', defaultExpectedToDueDate: true },
    );
    expect(rows[0].state).toBe('accepted');
    expect(rows[0].item.dueDate).toBe('2026-12-04');
    expect(rows[0].item.expectedDate).toBe('2026-12-04');
  });
});
