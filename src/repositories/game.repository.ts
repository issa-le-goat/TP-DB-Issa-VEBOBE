import db from '../database/database.js';
import type { Game, CreateGameInput } from '../models/game.model.js';

const SELECT_GAME = `
  SELECT id, title, editor,
         CAST(substr(release_year, 1, 4) AS INTEGER) AS release_year,
         genre, rating
  FROM games`;

function toParams(input: CreateGameInput) {
  return {
    title: input.title,
    editor: input.editor,
    releaseDate: `${input.release_year}-01-01`,
    genre: input.genre,
    rating: input.rating,
  };
}

export function getAllGames(): Game[] {
  return db.prepare(SELECT_GAME).all() as Game[];
}

export function getGameById(id: number): Game | undefined {
  return db.prepare(`${SELECT_GAME} WHERE id = ?`).get(id) as Game | undefined;
}

export function createGame(input: CreateGameInput): Game {
  const result = db
    .prepare(
      `INSERT INTO games (title, editor, release_year, genre, rating)
       VALUES (@title, @editor, @releaseDate, @genre, @rating)`
    )
    .run(toParams(input));
  return getGameById(Number(result.lastInsertRowid))!;
}

export function updateGame(id: number, input: CreateGameInput): Game | undefined {
  const result = db
    .prepare(
      `UPDATE games
       SET title = @title, editor = @editor, release_year = @releaseDate,
           genre = @genre, rating = @rating
       WHERE id = @id`
    )
    .run({ ...toParams(input), id });
  if (result.changes === 0) return undefined;
  return getGameById(id);
}

export function deleteGame(id: number): boolean {
  return db.prepare('DELETE FROM games WHERE id = ?').run(id).changes > 0;
}