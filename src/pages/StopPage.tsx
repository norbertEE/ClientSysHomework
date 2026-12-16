import { useNavigate, useParams } from 'react-router-dom'
import { Box, IconButton, Typography } from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import { useFetch } from '../hooks/useFetch'
import { stopUrl } from '../api/urls'
import type { Stop } from '../types'
import AsyncStatus from '../components/AsyncStatus'
import FavoriteButton from '../components/FavoriteButton'
import DepartureList from '../components/DepartureList'

/** Egy megálló indulásainak oldala; a megállót az URL `:id` része adja. */
export default function StopPage() {
    const { id } = useParams<{ id: string }>()
    const navigate = useNavigate()
    const { data: stop, error, loading } = useFetch<Stop>(id ? stopUrl(id) : null)

    return (
        <>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <IconButton onClick={() => navigate(-1)} aria-label="Vissza">
                    <ArrowBackIcon />
                </IconButton>
                <Typography variant="h6" sx={{ flexGrow: 1 }}>
                    {stop?.stop_name ?? 'Megálló'}
                </Typography>
                {stop && <FavoriteButton stop={stop} />}
            </Box>
            <AsyncStatus loading={loading} error={error} />
            {id && stop && <DepartureList stopId={id} />}
        </>
    )
}