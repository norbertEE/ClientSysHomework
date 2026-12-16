import { Link } from 'react-router-dom'
import { ListItem, ListItemButton, ListItemIcon, ListItemText } from '@mui/material'
import DirectionsBusIcon from '@mui/icons-material/DirectionsBus'
import type { Stop } from '../types'
import FavoriteButton from './FavoriteButton'

/** Egy megálló a listában: név, távolság (ha ismert), kedvenc-gomb; kattintásra megnyitja az indulásokat. */
export default function StopListItem({ stop }: { stop: Stop }) {
    return (
        <ListItem disablePadding secondaryAction={<FavoriteButton stop={stop} />}>
            <ListItemButton component={Link} to={`/stop/${stop.stop_id}`}>
                <ListItemIcon>
                    <DirectionsBusIcon />
                </ListItemIcon>
                <ListItemText
                    primary={stop.stop_name}
                    secondary={stop.distance !== undefined ? `${stop.distance} m` : undefined}
                />
            </ListItemButton>
        </ListItem>
    )
}