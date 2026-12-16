import { useEffect, useState } from 'react'

/** A helymeghatározás állapota; a `status` dönti el, hogy van-e `lat`/`lon` vagy `message`. */
export type GeoState =
    | { status: 'loading' }
    | { status: 'ready'; lat: number; lon: number }
    | { status: 'error'; message: string }

export interface LatLon {
    lat: number
    lon: number
}

export const DEAK_TER: LatLon = { lat: 47.4979, lon: 19.054 }

/**
 * A felhasználó helyzetét adja a böngésző Geolocation API-ja alapján.
 * Ha kézzel is megadtak egy pontot, az felülírja a böngésző válaszát.
 *
 * @returns `geo`: az aktuális állapot; `setManualLocation`: kézi pont beállítása,
 * `null`-lal visszaáll a böngészőtől kapott helyzetre
 */
export function useGeolocation() {
    const [browserState, setBrowserState] = useState<GeoState>(() =>
        'geolocation' in navigator
            ? { status: 'loading' }
            : { status: 'error', message: 'A böngésző nem támogatja a helymeghatározást.' },
    )
    const [manual, setManualLocation] = useState<LatLon | null>(null)

    useEffect(() => {
        if (!('geolocation' in navigator)) return

        navigator.geolocation.getCurrentPosition(
            (pos) =>
                setBrowserState({
                    status: 'ready',
                    lat: pos.coords.latitude,
                    lon: pos.coords.longitude,
                }),
            (err) =>
                setBrowserState({
                    status: 'error',
                    message:
                        err.code === err.PERMISSION_DENIED
                            ? 'Nem engedélyezted a helyhozzáférést.'
                            : 'Nem sikerült meghatározni a helyzetedet.',
                }),
            { enableHighAccuracy: true, timeout: 10000 },
        )
    }, [])

    // Ha van kézzel megadott pont, az számít; különben amit a böngésző mondott
    const geo: GeoState = manual ? { status: 'ready', ...manual } : browserState

    return { geo, setManualLocation }
}