import { List, Typography } from '@mui/material'
import type { Stop } from '../types'
import StopListItem from './StopListItem'

interface Props {
    stops: Stop[]
    emptyText?: string
}

/** Megállók listája, vagy az `emptyText` felirat, ha nincs egy sem. */
export default function StopList({ stops, emptyText = 'Nincs megálló.' }: Props) {
    if (stops.length === 0) {
        return (
            <Typography color="text.secondary" sx={{ py: 2 }}>
                {emptyText}
            </Typography>
        )
    }
    return (
        <List>
            {stops.map((s) => (
                <StopListItem key={s.stop_id} stop={s} />
            ))}
        </List>
    )
}