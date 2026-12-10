// ---- honest delivery estimate ----
// Orders placed before the cutoff (default 2:00 pm Eastern) on a business day ship that day;
// ground delivery is `transitDays` business days after it ships. Weekends and the listed
// holidays (YYYY-MM-DD, warehouse closed) are skipped. In the theme every value comes
// from Theme settings → Shipping cutoff.
const DEF = { hour: 14, tz: 'America/New_York', transitDays: 3, holidays: [] };
let CFG = { ...DEF };
export function setCutoff(c = {}) { CFG = { ...DEF, ...Object.fromEntries(Object.entries(c).filter(([, v]) => v != null && v !== '')) }; }

function zoned(d, tz) {
  const f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: 'numeric', hour12: false, year: 'numeric', month: 'numeric', day: 'numeric' });
  const o = Object.fromEntries(f.formatToParts(d).map((p) => [p.type, p.value]));
  return { h: +o.hour % 24, m: +o.minute, y: +o.year, mo: +o.month, d: +o.day };
}
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function deliveryEstimate(now = new Date()) {
  const { hour, tz } = CFG;
  const transit = +CFG.transitDays;
  const holidays = new Set((Array.isArray(CFG.holidays) ? CFG.holidays : String(CFG.holidays).split(/[\s,]+/)).filter(Boolean));
  const closed = (d) => [0, 6].includes(d.getDay()) || holidays.has(iso(d));
  const p = zoned(now, tz);
  // calendar date in the warehouse's time zone, held at noon so DST never shifts the day
  const today = new Date(p.y, p.mo - 1, p.d, 12);
  const next = (d) => { do { d.setDate(d.getDate() + 1); } while (closed(d)); return d; };
  const beforeCutoff = !closed(today) && p.h < +hour;
  const ship = new Date(today);
  if (!beforeCutoff) next(ship);
  const arrive = new Date(ship);
  for (let i = 0; i < transit; i++) next(arrive);
  const minsLeft = beforeCutoff ? (+hour - p.h) * 60 - p.m : null;
  const fmt = (d) => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  return { arrive: fmt(arrive), ship: fmt(ship), minsLeft, shipsToday: beforeCutoff };
}
export const fmtLeft = (m) => (m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m` : `${m}m`);
