import { createContext, useContext, type ReactNode } from 'react'
import type { Stop } from '../types'
import { useLocalStorage } from '../hooks/useLocalStorage'

interface FavoritesValue {
    favorites: Stop[]
    isFavorite: (id: string) => boolean
    toggleFavorite: (stop: Stop) => void
}

const FavoritesContext = createContext<FavoritesValue | null>(null)

/** A kedvenc megállók listáját adja az alkalmazásnak; a lista a localStorage-ban él. */
export function FavoritesProvider({ children }: { children: ReactNode }) {
    const [favorites, setFavorites] = useLocalStorage<Stop[]>('favorites', [])

    const isFavorite = (id: string) => favorites.some((s) => s.stop_id === id)

    const toggleFavorite = (stop: Stop) => {
        // a távolságot nem mentjük, mert elavulna
        const clean: Stop = {
            stop_id: stop.stop_id,
            stop_name: stop.stop_name,
            stop_lat: stop.stop_lat,
            stop_lon: stop.stop_lon,
        }
        setFavorites((prev) =>
            prev.some((s) => s.stop_id === clean.stop_id)
                ? prev.filter((s) => s.stop_id !== clean.stop_id)
                : [...prev, clean],
        )
    }

    return (
        <FavoritesContext value={{ favorites, isFavorite, toggleFavorite }}>
            {children}
        </FavoritesContext>
    )
}

/**
 * A kedvenc megállók listája és kezelőfüggvényei.
 * Csak a `FavoritesProvider`-en belül használható.
 */

// eslint-disable-next-line react-refresh/only-export-components
export function useFavorites() {
    const ctx = useContext(FavoritesContext)
    if (!ctx) throw new Error('useFavorites csak a FavoritesProvider-en belül használható')
    return ctx
}