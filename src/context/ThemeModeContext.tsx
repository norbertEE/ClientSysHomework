import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { CssBaseline, ThemeProvider } from '@mui/material'
import { makeTheme } from '../theme'
import { useLocalStorage } from '../hooks/useLocalStorage'

type Mode = 'light' | 'dark'

interface ThemeModeValue {
    mode: Mode
    toggleMode: () => void
}

const ThemeModeContext = createContext<ThemeModeValue | null>(null)

/** A világos/sötét téma állapotát adja a teljes alkalmazásnak, és be is állítja a MUI témát. A választás a localStorage-ban marad. */
export function ThemeModeProvider({ children }: { children: ReactNode }) {
    const [mode, setMode] = useLocalStorage<Mode>('theme-mode', 'light')
    const theme = useMemo(() => makeTheme(mode), [mode])
    const toggleMode = () => setMode((m) => (m === 'light' ? 'dark' : 'light'))

    return (
        <ThemeModeContext value={{ mode, toggleMode }}>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                {children}
            </ThemeProvider>
        </ThemeModeContext>
    )
}

/** Az aktuális témamód és a váltófüggvény. Csak a `ThemeModeProvider`-en belül használható. */

// eslint-disable-next-line react-refresh/only-export-components
export function useThemeMode() {
    const ctx = useContext(ThemeModeContext)
    if (!ctx) throw new Error("useThemeMode csak a ThemeModeProvider-en belül használható")
    return ctx
}