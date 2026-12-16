import { InputAdornment, TextField } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'

interface Props {
    value: string
    onChange: (value: string) => void
}

/** Keresőmező; a szöveget a szülő komponens tartja, ez csak jelzi a változást. */
export default function SearchBar({ value, onChange }: Props) {
    return (
        <TextField
            fullWidth
            autoFocus
            placeholder="Megálló vagy járat…"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            slotProps={{
                input: {
                    startAdornment: (
                        <InputAdornment position="start">
                            <SearchIcon />
                        </InputAdornment>
                    ),
                },
            }}
        />
    )
}