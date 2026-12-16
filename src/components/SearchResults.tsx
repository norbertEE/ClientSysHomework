import { List, Typography } from '@mui/material'
import type { SearchResponse } from '../types'
import StopList from './StopList'
import RouteListItem from './RouteListItem'

/** A keresés találatai megállók és járatok szerint csoportosítva. */
export default function SearchResults({ data }: { data: SearchResponse }) {
    if (data.stops.length === 0 && data.routes.length === 0) {
        return <Typography color="text.secondary">Nincs találat.</Typography>
    }
    return (
        <>
            {data.stops.length > 0 && (
                <>
                    <Typography variant="subtitle2" sx={{ mt: 2 }}>
                        Megállók
                    </Typography>
                    <StopList stops={data.stops} />
                </>
            )}
            {data.routes.length > 0 && (
                <>
                    <Typography variant="subtitle2" sx={{ mt: 2 }}>
                        Járatok
                    </Typography>
                    <List>
                        {data.routes.map((r) => (
                            <RouteListItem key={r.route_id} route={r} />
                        ))}
                    </List>
                </>
            )}
        </>
    )
}