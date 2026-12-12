/**
 * GTFS -> SQLite importer.
 *
 * Használat (a server/ mappából):
 *   npm run import                      (alapértelmezett útvonalak)
 *   npm run import -- <gtfs_mappa> <kimeneti.sqlite>
 *
 * Előtte csomagold ki a budapest_gtfs.zip-et a data/gtfs/ mappába.
 * A fájlokat streamelve olvassuk, mert a stop_times.txt nagyon nagy.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'csv-parse';
import Database from 'better-sqlite3';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const GTFS_DIR = process.argv[2] ?? path.resolve(__dirname, '../../data/gtfs');
const DB_PATH = process.argv[3] ?? path.resolve(__dirname, '../../data/gtfs.sqlite');
const BATCH_SIZE = 50_000;

/**
 * "HH:MM:SS" idő átváltása másodpercre. A GTFS-ben az érték meghaladhatja
 * a 24 órát (pl. "25:10:00" = az üzemnap utáni éjjel 1:10).
 */
function timeToSeconds(value) {
  if (!value) return null;
  const [h, m, s] = value.trim().split(':').map(Number);
  if ([h, m, s].some(Number.isNaN)) return null;
  return h * 3600 + m * 60 + s;
}

/** Üres string -> null, hogy az adatbázisban ne üres szövegek legyenek. */
const orNull = (v) => (v === undefined || v === '' ? null : v);

const SCHEMA = `
  DROP TABLE IF EXISTS stops;
  DROP TABLE IF EXISTS routes;
  DROP TABLE IF EXISTS trips;
  DROP TABLE IF EXISTS stop_times;
  DROP TABLE IF EXISTS calendar;
  DROP TABLE IF EXISTS calendar_dates;

  CREATE TABLE stops (
    stop_id TEXT PRIMARY KEY,
    stop_name TEXT NOT NULL,
    stop_lat REAL NOT NULL,
    stop_lon REAL NOT NULL,
    location_type INTEGER,
    parent_station TEXT
  );
  CREATE TABLE routes (
    route_id TEXT PRIMARY KEY,
    route_short_name TEXT,
    route_long_name TEXT,
    route_type INTEGER,
    route_color TEXT,
    route_text_color TEXT
  );
  CREATE TABLE trips (
    trip_id TEXT PRIMARY KEY,
    route_id TEXT NOT NULL,
    service_id TEXT NOT NULL,
    trip_headsign TEXT,
    direction_id INTEGER
  );
  CREATE TABLE stop_times (
    trip_id TEXT NOT NULL,
    stop_id TEXT NOT NULL,
    stop_sequence INTEGER NOT NULL,
    departure_secs INTEGER NOT NULL
  );
  CREATE TABLE calendar (
    service_id TEXT PRIMARY KEY,
    monday INTEGER, tuesday INTEGER, wednesday INTEGER, thursday INTEGER,
    friday INTEGER, saturday INTEGER, sunday INTEGER,
    start_date TEXT, end_date TEXT
  );
  CREATE TABLE calendar_dates (
    service_id TEXT NOT NULL,
    date TEXT NOT NULL,
    exception_type INTEGER NOT NULL
  );
`;

/** Az indexeket az adatok betöltése UTÁN hozzuk létre, így sokkal gyorsabb. */
const INDEXES = `
  CREATE INDEX idx_stops_lat_lon ON stops (stop_lat, stop_lon);
  CREATE INDEX idx_stops_name ON stops (stop_name);
  CREATE INDEX idx_routes_short_name ON routes (route_short_name);
  CREATE INDEX idx_trips_route ON trips (route_id);
  CREATE INDEX idx_stop_times_stop_dep ON stop_times (stop_id, departure_secs);
  CREATE INDEX idx_stop_times_trip ON stop_times (trip_id);
  CREATE INDEX idx_calendar_dates ON calendar_dates (date);
`;

/**
 * Egy GTFS fájl betöltése egy táblába.
 * @param db        az adatbázis
 * @param file      a fájl neve a GTFS mappán belül (pl. "stops.txt")
 * @param table     a céltábla neve
 * @param columns   a céltábla oszlopai (az INSERT sorrendje)
 * @param mapRow    egy CSV rekordból az oszlopok értékeit adó tömböt készít,
 *                  vagy null-t ad vissza, ha a sort ki kell hagyni
 */
async function loadTable(db, file, table, columns, mapRow) {
  const filePath = path.join(GTFS_DIR, file);
  if (!fs.existsSync(filePath)) {
    console.warn(`  ! ${file} nem található, kihagyva`);
    return;
  }

  const insert = db.prepare(
    `INSERT OR REPLACE INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`,
  );
  const insertBatch = db.transaction((rows) => {
    for (const row of rows) insert.run(row);
  });

  const parser = fs
    .createReadStream(filePath)
    .pipe(parse({ columns: true, bom: true, skip_empty_lines: true, relax_column_count: true }));

  let batch = [];
  let count = 0;
  for await (const record of parser) {
    const row = mapRow(record);
    if (!row) continue;
    batch.push(row);
    if (batch.length >= BATCH_SIZE) {
      insertBatch(batch);
      count += batch.length;
      batch = [];
      process.stdout.write(`\r  ${file}: ${count} sor`);
    }
  }
  insertBatch(batch);
  count += batch.length;
  console.log(`\r  ${file}: ${count} sor`);
}

async function main() {
  console.log(`GTFS mappa: ${GTFS_DIR}\nAdatbázis:  ${DB_PATH}`);
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

  const db = new Database(DB_PATH);
  db.pragma('journal_mode = OFF');
  db.pragma('synchronous = OFF');
  db.exec(SCHEMA);

  await loadTable(
    db, 'stops.txt', 'stops',
    ['stop_id', 'stop_name', 'stop_lat', 'stop_lon', 'location_type', 'parent_station'],
    (r) => [r.stop_id, r.stop_name, Number(r.stop_lat), Number(r.stop_lon),
      r.location_type ? Number(r.location_type) : 0, orNull(r.parent_station)],
  );
  await loadTable(
    db, 'routes.txt', 'routes',
    ['route_id', 'route_short_name', 'route_long_name', 'route_type', 'route_color', 'route_text_color'],
    (r) => [r.route_id, orNull(r.route_short_name), orNull(r.route_long_name),
      r.route_type ? Number(r.route_type) : null, orNull(r.route_color), orNull(r.route_text_color)],
  );
  await loadTable(
    db, 'trips.txt', 'trips',
    ['trip_id', 'route_id', 'service_id', 'trip_headsign', 'direction_id'],
    (r) => [r.trip_id, r.route_id, r.service_id, orNull(r.trip_headsign),
      r.direction_id ? Number(r.direction_id) : null],
  );
  await loadTable(
    db, 'calendar.txt', 'calendar',
    ['service_id', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday', 'start_date', 'end_date'],
    (r) => [r.service_id, Number(r.monday), Number(r.tuesday), Number(r.wednesday), Number(r.thursday),
      Number(r.friday), Number(r.saturday), Number(r.sunday), r.start_date, r.end_date],
  );
  await loadTable(
    db, 'calendar_dates.txt', 'calendar_dates',
    ['service_id', 'date', 'exception_type'],
    (r) => [r.service_id, r.date, Number(r.exception_type)],
  );
  await loadTable(
    db, 'stop_times.txt', 'stop_times',
    ['trip_id', 'stop_id', 'stop_sequence', 'departure_secs'],
    (r) => {
      const secs = timeToSeconds(r.departure_time) ?? timeToSeconds(r.arrival_time);
      return secs === null ? null : [r.trip_id, r.stop_id, Number(r.stop_sequence), secs];
    },
  );

  console.log('Indexek létrehozása...');
  db.exec(INDEXES);
  db.close();
  console.log('Kész.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
