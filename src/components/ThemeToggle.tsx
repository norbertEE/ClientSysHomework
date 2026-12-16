import { IconButton } from '@mui/material'
import DarkModeIcon from '@mui/icons-material/DarkMode'
import LightModeIcon from '@mui/icons-material/LightMode'
import { useThemeMode } from '../context/ThemeModeContext'

/** Gomb, amellyel a világos és sötét téma között lehet váltani. */
export default function ThemeToggle() {
    const { mode, toggleMode } = useThemeMode()
    return (
        <IconButton color="inherit" onClick={toggleMode} aria-label="Téma váltása">
            {mode === 'light' ? <DarkModeIcon /> : <LightModeIcon />}
        </IconButton>
    )
}