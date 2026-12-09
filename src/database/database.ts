import path from 'node:path';
import Database from 'better-sqlite3';
import { projectRoot } from '../config/paths.js';

const dbPath = path.join(projectRoot, 'src/database/game.db');
const db = new Database(dbPath);

export default db;