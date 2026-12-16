import { Box, ListItem, ListItemText, Typography } from '@mui/material'
import type { Departure } from '../types'
import RouteBadge from './RouteBadge'

/** Egy indulás: járatszám, irány, indulási idő és a hátralévő percek. */
export default function DepartureItem({ departure: d }: { departure: Departure }) {
    return (
        <ListItem divider>
            <Box sx={{ mr: 2 }}>
                <RouteBadge name={d.routeShortName} color={d.routeColor} textColor={d.routeTextColor} />
            </Box>
            <ListItemText primary={d.headsign} secondary={d.departureTime} />
            <Typography variant="body2" color="text.secondary">
                {d.minutesUntil <= 0 ? 'most' : `${d.minutesUntil} perc`}
            </Typography>
        </ListItem>
    )
}