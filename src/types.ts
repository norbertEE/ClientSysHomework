/** Egy megálló a szerver `stops` táblájából. A mezőnevek a GTFS-t követik (snake_case). */
export interface Stop {
    stop_id: string
    stop_name: string
    stop_lat: number
    stop_lon: number
    /** Távolság méterben a lekérdezett ponttól. Csak a `/nearby` végpont adja vissza. */
    distance?: number
}

/** Egy járat (route) adatai. A színek `#` nélküli hex kódok, és hiányozhatnak. */
export interface RouteInfo {
    route_id: string
    route_short_name: string
    route_long_name: string
    route_type: number
    route_color: string | null
    route_text_color: string | null
}

/** A `/search` végpont válasza: a találatok megállók és járatok szerint csoportosítva. */
export interface SearchResponse {
    stops: Stop[]
    routes: RouteInfo[]
}

/** Egy menetrend szerinti indulás egy megállóból. Ez a szerver camelCase-es alakja. */
export interface Departure {
    routeShortName: string
    routeType: number
    routeColor: string | null
    routeTextColor: string | null
    headsign: string

    /** Az indulás ideje "HH:MM" formában (24 óra felett is helyes, pl. 01:10). */
    departureTime: string

    /** Hány perc múlva indul a járat a lekérdezés pillanatától számítva. */
    minutesUntil: number
}