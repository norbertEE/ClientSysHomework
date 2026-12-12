import cors from 'cors';
import express from 'express';
import { stopsRouter } from './routes/stops.js';

const PORT = process.env.PORT ?? 3000;

const app = express();
app.use(cors()); // fejlesztés közben a React dev szerver másik porton fut
app.use('/api/stops', stopsRouter);

app.listen(PORT, () => console.log(`API fut: http://localhost:${PORT}`));
