import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Database from 'better-sqlite3';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** Az SQLite fájl helye: GTFS_DB környezeti változó, vagy a data/gtfs.sqlite. */
const DB_PATH = process.env.GTFS_DB ?? path.resolve(__dirname, '../../data/gtfs.sqlite');

/** Csak olvasható kapcsolat: az API soha nem módosítja az adatokat. */
export const db = new Database(DB_PATH, { readonly: true, fileMustExist: true });
