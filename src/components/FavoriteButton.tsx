import { IconButton } from '@mui/material'
import FavoriteIcon from '@mui/icons-material/Favorite'
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder'
import type { Stop } from '../types'
import { useFavorites } from '../context/FavoritesContext'

/** Szív alakú gomb, amellyel egy megálló kedvencnek jelölhető vagy a kedvencek közül eltávolítható. */
export default function FavoriteButton({ stop }: { stop: Stop }) {
    const { isFavorite, toggleFavorite } = useFavorites()
    const active = isFavorite(stop.stop_id)

    return (
        <IconButton
            aria-label={active ? 'Eltávolítás a kedvencekből' : 'Hozzáadás a kedvencekhez'}
            onClick={() => toggleFavorite(stop)}
            color={active ? 'error' : 'default'}
        >
            {active ? <FavoriteIcon /> : <FavoriteBorderIcon />}
        </IconButton>
    )
}