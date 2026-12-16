import { useEffect, useState } from 'react'

interface State<T> {
    url: string
    data?: T
    error?: string
}

/**
 * JSON-t kér le egy URL-ről `fetch`-csel, és követi a lekérdezés állapotát.
 *
 * @param url - a lekérdezendő cím; `null` esetén nem történik kérés
 * @param refreshMs - ha meg van adva, ennyi ezredmásodpercenként újra lekéri az adatot
 * @returns `data`, `error` és `loading`; ez utóbbi az URL-ből és az eredményből számolódik
 */
export function useFetch<T>(url: string | null, refreshMs?: number) {
    const [state, setState] = useState<State<T> | null>(null)
    const [tick, setTick] = useState(0)

    useEffect(() => {
        if (!refreshMs) return
        const id = setInterval(() => setTick((t) => t + 1), refreshMs)
        return () => clearInterval(id)
    }, [refreshMs])

    useEffect(() => {
        if (!url) return
        let cancelled = false

        fetch(url)
            .then((res) => {
                if (!res.ok) throw new Error(`Hiba a szervertől(${ res.status })`)
                return res.json() as Promise<T>
            })
            .then((data) => {
                if (!cancelled) setState({url, data})
            })
            .catch((err: Error) => {
                if (!cancelled) setState({url, error: err.message})
            }) 

        // cleanup: ha az url közben megváltozik, a régi válasz ne írja felül az újat
        return () => { cancelled = true }
    }, [url, tick])

    // Csak akkor tekintjük érvényesnek az eredményt, ha ugyanahhoz az url-hez tartozik
    const current = state && state.url === url ? state : null
    return {
        data: current?.data,
        error: current?.error,
        loading: url !== null && current === null,
    }
}