const MONTHS = {
  jan: '01', january: '01', feb: '02', february: '02', mar: '03', march: '03',
  apr: '04', april: '04', may: '05', jun: '06', june: '06', jul: '07', july: '07',
  aug: '08', august: '08', sep: '09', sept: '09', september: '09', oct: '10', october: '10',
  nov: '11', november: '11', dec: '12', december: '12',
};

export function isDateOnly(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}

function buildValidDate(year, month, day) {
  const y = String(year).padStart(4, '0');
  const m = String(month).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  const iso = `${y}-${m}-${d}`;
  return isDateOnly(iso) ? iso : null;
}

/**
 * Normalize canonical ISO dates and unambiguous/configured Indian date strings into YYYY-MM-DD.
 * Ambiguous numeric DD/MM vs MM/DD dates (where both day and month <= 12) require dateFormat='dmy'.
 */
export function normalizeIndianDate(raw, { dateFormat = 'auto' } = {}) {
  if (typeof raw !== 'string') return null;
  const value = raw.trim();
  if (!value) return null;

  if (isDateOnly(value)) return value;

  const ymd = value.match(/^(\d{4})[./](\d{1,2})[./](\d{1,2})$/);
  if (ymd) return buildValidDate(Number(ymd[1]), Number(ymd[2]), Number(ymd[3]));

  const namedDayFirst = value.match(/^(\d{1,2})[\s/-]([A-Za-z]+)[\s/,-]+(\d{2}|\d{4})$/);
  if (namedDayFirst) {
    const mon = MONTHS[namedDayFirst[2].toLowerCase()];
    if (!mon) return null;
    const rawYear = Number(namedDayFirst[3]);
    const year = namedDayFirst[3].length === 2 ? 2000 + rawYear : rawYear;
    return buildValidDate(year, mon, Number(namedDayFirst[1]));
  }

  const namedMonthFirst = value.match(/^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/);
  if (namedMonthFirst) {
    const mon = MONTHS[namedMonthFirst[1].toLowerCase()];
    if (!mon) return null;
    return buildValidDate(Number(namedMonthFirst[3]), mon, Number(namedMonthFirst[2]));
  }

  const dmy = value.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2}|\d{4})$/);
  if (dmy) {
    const first = Number(dmy[1]);
    const second = Number(dmy[2]);
    const rawYear = Number(dmy[3]);
    const year = dmy[3].length === 2 ? 2000 + rawYear : rawYear;
    if (second > 12 && first <= 12) return null; // Clearly MM/DD/YYYY -> avoid silently swapping
    if (first > 12 || dateFormat === 'dmy') {
      return buildValidDate(year, second, first);
    }
    return null;
  }

  return null;
}

export function todayIndia(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}
