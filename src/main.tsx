import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { ThemeModeProvider } from './context/ThemeModeContext.tsx'
import { FavoritesProvider } from './context/FavoritesContext.tsx'

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <BrowserRouter>
            <ThemeModeProvider>
                <FavoritesProvider>
                    <App />
                </FavoritesProvider>
            </ThemeModeProvider>
        </BrowserRouter>
    </StrictMode>,
)