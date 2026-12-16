import { Link } from 'react-router-dom'
import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import type { Stop } from '../types'

interface Props {
    center: [number, number]
    stops: Stop[]
}

/** Térkép a felhasználó helyzetével és a közeli megállókkal; a jelölőre kattintva a megálló oldalára lehet jutni. */
export default function StopsMap({ center, stops }: Props) {
    return (
        <MapContainer
            key={`${center[0]},${center[1]}` }
            center={center}
            zoom={16}
            style={{ height: '65vh', borderRadius: 8 }}
        >
            <TileLayer
                attribution="&copy; OpenStreetMap közreműködők"
                url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <CircleMarker center={center} radius={8} pathOptions={{ color: '#1976d2', fillOpacity: 1 }}>
                <Popup>Te itt vagy</Popup>
            </CircleMarker>
            {stops.map((s) => (
                <CircleMarker
                    key={s.stop_id}
                    center={[s.stop_lat, s.stop_lon]}
                    radius={7}
                    pathOptions={{ color: '#7b2d8e' }}
                >
                    <Popup>
                        <Link to={`/stop/${s.stop_id}`}>{s.stop_name}</Link>
                    </Popup>
                </CircleMarker>
            ))}
        </MapContainer>
    )
}