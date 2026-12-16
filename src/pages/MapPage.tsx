import { useGeolocation, DEAK_TER } from '../hooks/useGeolocation'
import { useFetch } from '../hooks/useFetch'
import { nearbyUrl } from '../api/urls'
import type { Stop } from '../types'
import LocationStatus from '../components/LocationStatus'
import AsyncStatus from '../components/AsyncStatus'
import StopsMap from '../components/StopsMap'

/** A környező megállók térképes nézete. */
export default function MapPage() {
    const { geo, setManualLocation } = useGeolocation()
    const url = geo.status === 'ready' ? nearbyUrl(geo.lat, geo.lon, 800) : null
    const { data, error, loading } = useFetch<Stop[]>(url)

    return (
        <>
            <LocationStatus geo={geo} onPickFallback={() => setManualLocation(DEAK_TER)} />
            <AsyncStatus loading={loading} error={error} />
            {geo.status === 'ready' && data && (
                <StopsMap center={[geo.lat, geo.lon]} stops={data} />
            )}
        </>
    )
}