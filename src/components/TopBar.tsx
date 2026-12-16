import { AppBar, Toolbar, Typography } from '@mui/material'
import ThemeToggle from './ThemeToggle'

/** Felső sáv az alkalmazás nevével és a témaváltóval. */
export default function TopBar() {
    return (
        <AppBar position="sticky">
            <Toolbar>
                <Typography variant="h6" sx={{ flexGrow: 1 }}>
                    Budapest Go Mini
                </Typography>
                <ThemeToggle />
            </Toolbar>
        </AppBar>
    )
}