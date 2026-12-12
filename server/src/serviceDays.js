import { db } from './db.js';

const WEEKDAY_COLUMNS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

/**
 * A jelenlegi budapesti dátum és időpont.
 * A szerver időzónájától függetlenül mindig Europe/Budapest szerint számol.
 * @returns {{ year: number, month: number, day: number, secondsSinceMidnight: number }}
 */
export function getBudapestNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Budapest',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type) => Number(parts.find((p) => p.type === type).value);
  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    secondsSinceMidnight: get('hour') * 3600 + get('minute') * 60 + get('second'),
  };
}

/**
 * Egy naptári nap eltolása. A GTFS-dátumot UTC-ben kezeljük, mert csak a
 * naptári nap számít, az időzóna nem.
 * @returns {{ gtfsDate: string, weekdayColumn: string }} pl. "20261212" és "saturday"
 */
export function shiftDay({ year, month, day }, offsetDays) {
  const d = new Date(Date.UTC(year, month - 1, day + offsetDays));
  const gtfsDate =
    String(d.getUTCFullYear()) +
    String(d.getUTCMonth() + 1).padStart(2, '0') +
    String(d.getUTCDate()).padStart(2, '0');
  return { gtfsDate, weekdayColumn: WEEKDAY_COLUMNS[d.getUTCDay()] };
}

const baseServicesStmts = {};
const addedStmt = db.prepare(`SELECT service_id FROM calendar_dates WHERE date = ? AND exception_type = 1`);
const removedStmt = db.prepare(`SELECT service_id FROM calendar_dates WHERE date = ? AND exception_type = 2`);

/**
 * Az adott napon közlekedő service_id-k halmaza:
 * a calendar.txt heti rendje + a calendar_dates.txt kivételei (hozzáadott / törölt napok).
 * @param {string} gtfsDate  "YYYYMMDD"
 * @param {string} weekdayColumn  a calendar tábla nap-oszlopa (pl. "monday")
 * @returns {Set<string>}
 */
export function getActiveServices(gtfsDate, weekdayColumn) {
  // A weekdayColumn csak a fenti fix listából jöhet, ezért biztonságos az SQL-be írni.
  baseServicesStmts[weekdayColumn] ??= db.prepare(
    `SELECT service_id FROM calendar WHERE ${weekdayColumn} = 1 AND start_date <= ? AND end_date >= ?`,
  );
  const active = new Set(baseServicesStmts[weekdayColumn].all(gtfsDate, gtfsDate).map((r) => r.service_id));
  for (const r of addedStmt.all(gtfsDate)) active.add(r.service_id);
  for (const r of removedStmt.all(gtfsDate)) active.delete(r.service_id);
  return active;
}
