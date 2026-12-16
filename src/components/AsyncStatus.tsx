import { Alert, Box, CircularProgress } from '@mui/material'

interface Props {
    loading: boolean
    error?: string
}

/** Betöltésjelző vagy hibaüzenet egy lekérdezés állapota alapján; kész adatnál nem renderel semmit. */
export default function AsyncStatus({ loading, error }: Props) {
    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <CircularProgress />
            </Box>
        )
    }
    if (error) return <Alert severity="error">{error}</Alert>
    return null
}