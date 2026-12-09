import {db} from '../database/database.js';
import type {Game, CreateGameInput} from '../models/game.model.js';

const SELECT_GAME =
    'SELECT id, title, editor, release_year AS releaseYear, genre, rating FROM games';

type GameRow = Omit<Game, 'releaseYear'> & {releaseYear: number};

function toGame(row: GameRow): Game {
    return {...row, releaseYear: String(row.releaseYear)};
}

export function findAll(): Game[] {
    const rows = db.prepare(`${SELECT_GAME} ORDER BY id`).all() as GameRow[];
    return rows.map(toGame);
}

export function findById(id: number): Game | undefined {
    const row = db.prepare(`${SELECT_GAME} WHERE id = ?`).get(id) as GameRow | undefined;
    return row ? toGame(row) : undefined;
}

export function insert(input: CreateGameInput): Game {
    const result = db.prepare(
        'INSERT INTO games (title, editor, release_year, genre, rating) ' +
        'VALUES (@title, @editor, @releaseYear, @genre, @rating)'
    ).run(input);
    return findById(Number(result.lastInsertRowid))!;
}

export function update(id: number, input: CreateGameInput): Game | undefined {
    const result = db.prepare(
        'UPDATE games SET title = @title, editor = @editor, release_year = @releaseYear, ' +
        'genre = @genre, rating = @rating WHERE id = @id'
    ).run({...input, id});
    return findById(id);
}

export function remove(id: number): boolean {
    return db.prepare('DELETE FROM games WHERE id = ?').run(id).changes > 0;
}