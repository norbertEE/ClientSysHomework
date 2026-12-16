import { List, Typography } from '@mui/material'
import { useFetch } from '../hooks/useFetch'
import { departuresUrl } from '../api/urls'
import type { Departure } from '../types'
import AsyncStatus from './AsyncStatus'
import DepartureItem from './DepartureItem'

/** Egy megálló következő indulásai; 30 másodpercenként magától frissül. */
export default function DepartureList({ stopId }: { stopId: string }) {
    const { data, error, loading } = useFetch<Departure[]>(departuresUrl(stopId), 30000)

    return (
        <>
            <AsyncStatus loading={loading} error={error} />
            {data?.length === 0 && (
                <Typography color="text.secondary" sx={{ py: 2 }}>
                    Nincs indulás a következő 6 órában.
                </Typography>
            )}
            {data && (
                <List>
                    {data.map((d, i) => (
                        // nincs egyedi azonosító az indulásokon, ezért kivételesen az index is kell a kulcsba
                        <DepartureItem key={`${d.routeShortName}-${d.departureTime}-${i}`} departure={d} />
                    ))}
                </List>
            )}
        </>
    )
}