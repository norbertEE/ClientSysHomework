import { useEffect, useState } from 'react'

/**
 * Késleltetve adja vissza az értéket: csak akkor frissül, ha az eredeti érték
 * `delay` ideig már nem változott.
 *
 * @param value - a figyelt érték (például a keresőmező szövege)
 * @param delay - várakozás ezredmásodpercben
 */
export function useDebounce<T>(value: T, delay = 400): T {
    const [debounced, setDebounced] = useState(value)

    useEffect(() => {
        const id = setTimeout(() => setDebounced(value), delay)
        return () => clearTimeout(id) // minden új betűnél törli az előző időzítőt
    }, [value, delay])

    return debounced
}