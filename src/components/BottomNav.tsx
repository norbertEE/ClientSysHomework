import { useLocation, useNavigate } from 'react-router-dom'
import { BottomNavigation, BottomNavigationAction, Paper } from '@mui/material'
import NearMeIcon from '@mui/icons-material/NearMe'
import SearchIcon from '@mui/icons-material/Search'
import MapIcon from '@mui/icons-material/Map'
import FavoriteIcon from '@mui/icons-material/Favorite'

const tabs = [
    { label: 'Közelben', path: '/', icon: <NearMeIcon /> },
    { label: 'Keresés', path: '/search', icon: <SearchIcon /> },
    { label: 'Térkép', path: '/map', icon: <MapIcon /> },
    { label: 'Kedvencek', path: '/favorites', icon: <FavoriteIcon /> },
]

/** Alsó navigációs sáv a fő oldalak között; a megálló oldalán is a "Megállók" fül aktív. */
export default function BottomNav() {
    const { pathname } = useLocation()
    const navigate = useNavigate()
    const current = tabs.find((t) => t.path === pathname)?.path ?? false

    return (
        <Paper sx={{ position: 'fixed', bottom: 0, left: 0, right: 0 }} elevation={3}>
            <BottomNavigation showLabels value={current} onChange={(_, path) => navigate(path)}>
                {tabs.map((t) => (
                    <BottomNavigationAction key={t.path} label={t.label} value={t.path} icon={t.icon} />
                ))}
            </BottomNavigation>
        </Paper>
    )
}