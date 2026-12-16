import { Box } from '@mui/material'

interface Props {
    name: string
    color?: string | null
    textColor?: string | null
}

/** Egy járat számát mutató színes címke; a színek a GTFS-ből jönnek, hiányuk esetén az alapszín. */
export default function RouteBadge({ name, color, textColor }: Props) {
    return (
        <Box 
            sx={{
                minWidth: 48,
                px: 1,
                py: 0.5,
                borderRadius: 1,
                textAlign: 'center',
                fontWeight: 700,
                bgcolor: color ? `#${color}` : 'primary.main',
                color: textColor ? `#${textColor}` : 'primary.contrastText',
            }}
        >
            {name}
        </Box>

    )
}