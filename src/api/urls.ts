const BASE = '/api/stops'

/**
 * A közeli megállókat lekérő URL.
 * @param lat - szélességi fok
 * @param lon - hosszúsági fok
 * @param radius - keresési sugár méterben (a szerver 50 és 3000 közé szorítja)
 */
export const nearbyUrl = (lat: number, lon: number, radius = 500) => `${BASE}/nearby?lat=${lat}&lon=${lon}&radius=${radius}&limit=30`

/**
 * A megállók és járatok keresésére szolgáló URL.
 * @param q - keresett szöveg; URL-kódolva kerül a címbe
 */
export const searchUrl = (q: string) => `${BASE}/search?q=${encodeURIComponent(q)}`

/** Egy megálló adatait lekérő URL. */
export const stopUrl = (id: string) => `${BASE}/${encodeURIComponent(id)}`

/** Egy megálló következő indulásait lekérő URL (legfeljebb 15 találat). */
export const departuresUrl = (id: string) => `${BASE}/${encodeURIComponent(id)}/departures?limit=15`