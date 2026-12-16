import { Outlet } from 'react-router-dom'
import { Container } from '@mui/material'
import TopBar from './TopBar'
import BottomNav from './BottomNav'

/** Az alkalmazás közös váza: felső sáv, a mindenkori oldal és az alsó navigáció. */
export default function AppLayout() {
    return (
        <>
            <TopBar />
            <Container maxWidth="sm" sx={{ py: 2, pb: 10 }}>
                <Outlet />
            </Container>
            <BottomNav />
        </>
    )
}