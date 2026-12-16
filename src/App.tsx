import { Route, Routes } from 'react-router-dom'
import AppLayout from './components/AppLayout'
import NearbyPage from './pages/NearbyPage'
import SearchPage from './pages/SearchPage'
import MapPage from './pages/MapPage'
import FavoritesPage from './pages/FavoritesPage'
import StopPage from './pages/StopPage'

export default function App() {
    return (
        <Routes>
            <Route element={<AppLayout />}>
                <Route index element={<NearbyPage />} />
                <Route path="search" element={<SearchPage />} />
                <Route path="map" element={<MapPage />} />
                <Route path="favorites" element={<FavoritesPage />} />
                <Route path="stop/:id" element={<StopPage />} />
            </Route>
        </Routes>
    )
}