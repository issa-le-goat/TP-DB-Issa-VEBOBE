import Database from 'better-sqlite3';
import path from 'node:path';
import {projectRoot} from '../config/paths.js';

// fileMustExist évite de créer une base vide si game.db est introuvable.
export const db = new Database(path.join(projectRoot, 'src/database/game.db'), {fileMustExist: true});