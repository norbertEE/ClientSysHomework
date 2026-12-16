import { useEffect, useState } from 'react'

/**
 * Olyan állapot, amely a böngésző localStorage-ában is megőrződik.
 * A `useState`-hez hasonlóan tér vissza, az érték JSON-ként van tárolva.
 *
 * @param key - a localStorage kulcsa
 * @param initial - kezdőérték, ha még nincs mentett adat vagy hibás
 */
export function useLocalStorage<T>(key: string, initial: T) {
    const [value, setValue] = useState<T>(() => {
        try {
            const raw = localStorage.getItem(key)
            return raw ? (JSON.parse(raw) as T) : initial
        } catch {
            return initial
        }
    })

    useEffect(() => {
        localStorage.setItem(key, JSON.stringify(value))
    }, [key, value])

    return [value, setValue] as const
}