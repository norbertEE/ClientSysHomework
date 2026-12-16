import { Box, ListItem, ListItemText } from '@mui/material'
import type { RouteInfo } from '../types'
import RouteBadge from './RouteBadge'

/** Egy járat a keresési találatok között: számcímke és hosszú név. */
export default function RouteListItem({ route }: { route: RouteInfo }) {
    return (
        <ListItem divider>
            <Box sx={{ mr: 2 }}>
                <RouteBadge
                    name={route.route_short_name}
                    color={route.route_color}
                    textColor={route.route_text_color}
                />
            </Box>
            <ListItemText primary={route.route_long_name ?? ''} />
        </ListItem>
    )
}