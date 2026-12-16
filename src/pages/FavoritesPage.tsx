import { Typography } from '@mui/material'
import { useFavorites } from '../context/FavoritesContext'
import StopList from '../components/StopList'

/** A kedvenc megállók oldala. */
export default function FavoritesPage() {
    const { favorites } = useFavorites()
    return (
        <>
            <Typography variant="h5" gutterBottom>
                Kedvenc megállók
            </Typography>
            <StopList stops={favorites} emptyText="Még nincs kedvenc megállód. Jelöld meg őket a szívvel!" />
        </>
    )
}