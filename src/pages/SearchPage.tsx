import { useState } from 'react'
import { useDebounce } from '../hooks/useDebounce'
import { useFetch } from '../hooks/useFetch'
import { searchUrl } from '../api/urls'
import type { SearchResponse } from '../types'
import SearchBar from '../components/SearchBar'
import AsyncStatus from '../components/AsyncStatus'
import SearchResults from '../components/SearchResults'

/** Keresőoldal, késleltetett (debounce-olt) lekérdezéssel. */
export default function SearchPage() {
    const [text, setText] = useState('')
    const debounced = useDebounce(text, 400)
    const query = debounced.trim()

    const url = query.length >= 2 ? searchUrl(query) : null
    const { data, error, loading } = useFetch<SearchResponse>(url)

    return (
        <>
            <SearchBar value={text} onChange={setText} />
            <AsyncStatus loading={loading} error={error} />
            {data && <SearchResults data={data} />}
        </>
    )
}