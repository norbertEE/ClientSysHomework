import { createTheme } from '@mui/material/styles'

/**
 * Material UI témát készít a megadott módhoz.
 * @param mode - `'light'` vagy `'dark'`
 */
export const makeTheme = (mode: 'light' | 'dark') =>
    createTheme({
        palette: { mode, primary: { main: '#7b2d8e' }},
    })