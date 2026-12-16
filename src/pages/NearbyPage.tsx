import { Typography } from '@mui/material'
import { useGeolocation, DEAK_TER } from '../hooks/useGeolocation'
import { useFetch } from '../hooks/useFetch'
import { nearbyUrl } from '../api/urls'
import type { Stop } from '../types'
import LocationStatus from '../components/LocationStatus'
import AsyncStatus from '../components/AsyncStatus'
import StopList from '../components/StopList'

/** A közeli megállók oldala. */
export default function NearbyPage() {
    const { geo, setManualLocation } = useGeolocation()
    const url = geo.status === 'ready' ? nearbyUrl(geo.lat, geo.lon) : null
    const { data, error, loading } = useFetch<Stop[]>(url)

    return (
        <>
            <Typography variant="h5" gutterBottom>
                Közeli megállók
            </Typography>
            <LocationStatus geo={geo} onPickFallback={() => setManualLocation(DEAK_TER)} />
            <AsyncStatus loading={loading} error={error} />
            {data && <StopList stops={data} emptyText="Nincs megálló 500 méteren belül." />}
        </>
    )
}