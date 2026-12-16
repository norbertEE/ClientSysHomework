import { Alert, Box, Button, LinearProgress } from '@mui/material'
import PlaceIcon from '@mui/icons-material/Place'
import type { GeoState } from '../hooks/useGeolocation'

interface Props {
    geo: GeoState
    onPickFallback: () => void
}

/** A helymeghatározás állapotát (töltés, hiba) mutatja, és a tartalék hely gombját adja. */
export default function LocationStatus({ geo, onPickFallback }: Props) {
    return (
        <Box sx={{ mb: 1 }}>
            {geo.status === 'loading' && <LinearProgress />}
            {geo.status === 'error' &&
                <>
                    <Alert severity="warning">{geo.message}</Alert>
                    <Button
                    size="small"
                    startIcon={<PlaceIcon />}
                    onClick={onPickFallback}
                    >
                        Deák Ferenc tér
                    </Button>
                </>
            }
        </Box>
    )
}