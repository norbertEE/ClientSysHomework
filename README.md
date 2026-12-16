# Budapest Go Mini

## Függőségek telepítése

A projekt gyökerében (frontend):

```
npm install
npm install @mui/material @emotion/react @emotion/styled @mui/icons-material react-router-dom leaflet react-leaflet
npm install -D @types/leaflet
```

A `server/` mappában (backend):

```
npm install
```

## Backend indítása

1. Töltsd le a GTFS-t: https://bkk.hu/gtfs/budapest_gtfs.zip
2. Csomagold ki a `data/gtfs/` mappába (ott legyen a `stops.txt`, `stop_times.txt`, stb.)
3. A `server/` mappában:
   ```
   npm install
   npm run import     # létrehozza a data/gtfs.sqlite fájlt (a stop_times miatt eltarthat egy ideig)
   npm start          # API: http://localhost:3000
   ```

## Frontend indítása

A projekt gyökerében (közben a backendnek is futnia kell):

```
npm run dev          # http://localhost:63576
```

## API

| Végpont | Leírás |
|---|---|
| `GET /api/stops/nearby?lat=&lon=&radius=&limit=` | közeli megállók, távolság szerint |
| `GET /api/stops/search?q=` | megállók és járatok keresése (min. 2 karakter) |
| `GET /api/stops/:id` | egy megálló adatai |
| `GET /api/stops/:id/departures?limit=` | következő menetrend szerinti indulások |