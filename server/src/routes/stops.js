import { Router } from 'express';
import { db } from '../db.js';
import { getActiveServices, getBudapestNow, shiftDay } from '../serviceDays.js';

export const stopsRouter = Router();

const EARTH_RADIUS_M = 6_371_000;

/** Két koordináta távolsága méterben (haversine-képlet). */
function distanceMeters(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(a));
}

/** Egész szám kinyerése a query stringből, min/max közé szorítva. */
function intParam(value, fallback, min, max) {
  const n = Number.parseInt(value, 10);
  return Number.isNaN(n) ? fallback : Math.min(max, Math.max(min, n));
}

const nearbyStmt = db.prepare(`
  SELECT stop_id, stop_name, stop_lat, stop_lon FROM stops
  WHERE stop_lat BETWEEN ? AND ? AND stop_lon BETWEEN ? AND ?
    AND (location_type IS NULL OR location_type = 0)
`);

/**
 * GET /api/stops/nearby?lat=&lon=&radius=&limit=
 * A megadott ponthoz közeli megállók, távolság szerint rendezve.
 */
stopsRouter.get('/nearby', (req, res) => {
  const lat = Number(req.query.lat);
  const lon = Number(req.query.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return res.status(400).json({ error: 'lat és lon kötelező számok' });
  }
  const radius = intParam(req.query.radius, 500, 50, 3000);
  const limit = intParam(req.query.limit, 30, 1, 100);

  // Először a gyors téglalapos (bounding box) szűrés, utána a pontos távolság.
  const dLat = radius / 111_320;
  const dLon = radius / (111_320 * Math.cos((lat * Math.PI) / 180));
  const rows = nearbyStmt.all(lat - dLat, lat + dLat, lon - dLon, lon + dLon);

  const stops = rows
    .map((s) => ({ ...s, distance: Math.round(distanceMeters(lat, lon, s.stop_lat, s.stop_lon)) }))
    .filter((s) => s.distance <= radius)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit);
  res.json(stops);
});

const searchStopsStmt = db.prepare(`
  SELECT stop_id, stop_name, stop_lat, stop_lon FROM stops
  WHERE stop_name LIKE ? AND (location_type IS NULL OR location_type = 0)
  ORDER BY stop_name LIMIT ?
`);
const searchRoutesStmt = db.prepare(`
  SELECT route_id, route_short_name, route_long_name, route_type, route_color, route_text_color
  FROM routes WHERE route_short_name LIKE ? ORDER BY route_short_name LIMIT ?
`);

/**
 * GET /api/stops/search?q=
 * Megállók és járatok keresése névre / számra. Legalább 2 karakter kell.
 */
stopsRouter.get('/search', (req, res) => {
  const q = String(req.query.q ?? '').trim();
  if (q.length < 2) return res.json({ stops: [], routes: [] });
  // A LIKE speciális karaktereit (% és _) nem kezeljük külön, a kereséshez elég így.
  const pattern = `%${q}%`;
  res.json({
    stops: searchStopsStmt.all(pattern, 20),
    routes: searchRoutesStmt.all(pattern, 20),
  });
});

const stopByIdStmt = db.prepare(`SELECT stop_id, stop_name, stop_lat, stop_lon FROM stops WHERE stop_id = ?`);

/** GET /api/stops/:id: egy megálló adatai. */
stopsRouter.get('/:id', (req, res) => {
  const stop = stopByIdStmt.get(req.params.id);
  if (!stop) return res.status(404).json({ error: 'Nincs ilyen megálló' });
  res.json(stop);
});

const departuresStmt = db.prepare(`
  SELECT st.departure_secs, t.service_id, t.trip_headsign,
         r.route_short_name, r.route_type, r.route_color, r.route_text_color
  FROM stop_times st
  JOIN trips t ON t.trip_id = st.trip_id
  JOIN routes r ON r.route_id = t.route_id
  WHERE st.stop_id = ? AND st.departure_secs >= ? AND st.departure_secs < ?
  ORDER BY st.departure_secs
`);

/** Másodperc -> "HH:MM" (24 óra felett is helyesen: 25:10 -> 01:10). */
function formatTime(secs) {
  const h = Math.floor(secs / 3600) % 24;
  const m = Math.floor((secs % 3600) / 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * GET /api/stops/:id/departures?limit=
 * A megálló következő, menetrend szerinti indulásai a mai (budapesti) naptól számítva.
 *
 * Az éjjel 24 óra utáni indulások a GTFS-ben az ELŐZŐ üzemnaphoz tartoznak
 * (pl. 25:10:00), ezért a tegnapi üzemnapot is megnézzük.
 */
stopsRouter.get('/:id/departures', (req, res) => {
  const stopId = req.params.id;
  if (!stopByIdStmt.get(stopId)) return res.status(404).json({ error: 'Nincs ilyen megálló' });
  const limit = intParam(req.query.limit, 10, 1, 50);

  const now = getBudapestNow();
  const WINDOW = 6 * 3600; // legfeljebb a következő 6 óra indulásait nézzük
  const departures = [];

  // dayOffset 0 = mai üzemnap, -1 = tegnapi üzemnap (éjszakai indulások)
  for (const dayOffset of [-1, 0]) {
    const { gtfsDate, weekdayColumn } = shiftDay(now, dayOffset);
    const active = getActiveServices(gtfsDate, weekdayColumn);
    if (active.size === 0) continue;

    // A mai éjfélhez képest "most" az adott üzemnap saját időskáláján:
    const nowInServiceDay = now.secondsSinceMidnight - dayOffset * 86_400;
    const rows = departuresStmt.all(stopId, nowInServiceDay, nowInServiceDay + WINDOW);
    for (const row of rows) {
      if (!active.has(row.service_id)) continue;
      departures.push({
        routeShortName: row.route_short_name,
        routeType: row.route_type,
        routeColor: row.route_color,
        routeTextColor: row.route_text_color,
        headsign: row.trip_headsign,
        departureTime: formatTime(row.departure_secs),
        minutesUntil: Math.round((row.departure_secs - nowInServiceDay) / 60),
        sortKey: row.departure_secs + dayOffset * 86_400,
      });
    }
  }

  departures.sort((a, b) => a.sortKey - b.sortKey);
  res.json(departures.slice(0, limit).map(({ sortKey, ...d }) => d));
});
