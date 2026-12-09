import {db} from '../database/database.js';
import type {Game, CreateGameInput} from '../models/game.model.js';

// L'alias fait la correspondance release_year -> releaseYear.
const SELECT_GAME =
    'SELECT id, title, editor, release_year AS releaseYear, genre, rating FROM games';

export function findAll(): Game[] {
    return db.prepare(`${SELECT_GAME} ORDER BY id`).all() as Game[];
}

export function findById(id: number): Game | undefined {
    return db.prepare(`${SELECT_GAME} WHERE id = ?`).get(id) as Game | undefined;
}

export function insert(input: CreateGameInput): Game {
    const result = db.prepare(
        'INSERT INTO games (title, editor, release_year, genre, rating) ' +
        'VALUES (@title, @editor, @releaseYear, @genre, @rating)'
    ).run(input);
    // lastInsertRowid est de type number | bigint.
    return findById(Number(result.lastInsertRowid))!;
}

export function update(id: number, input: CreateGameInput): boolean {
    const result = db.prepare(
        'UPDATE games SET title = @title, editor = @editor, release_year = @releaseYear, ' +
        'genre = @genre, rating = @rating WHERE id = @id'
    ).run({...input, id});
    return result.changes > 0;
}

export function remove(id: number): boolean {
    return db.prepare('DELETE FROM games WHERE id = ?').run(id).changes > 0;
}