import * as repository from '../repositories/game.repository.js';
import type { Game, CreateGameInput } from '../models/game.model.js';

export class HttpError extends Error {
    constructor(public status: number, message: string, public details?: string[]) {
        super(message);
        this.name = 'HttpError';
    }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyText(value: unknown): value is string {
    return typeof value === 'string' && value.trim() !== '';
}

function isNumberInRange(value: unknown, min: number, max: number): value is number {
    return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

function readText(value: unknown, message: string, errors: string[]): string {
    if (isNonEmptyText(value)) return value.trim();
    errors.push(message);
    return '';
}

function readYearText(
    value: unknown,
    min: number,
    max: number,
    message: string,
    errors: string[],
): string {
    if (typeof value === 'string') {
        const text = value.trim();
        if (/^\d{4}$/.test(text)) {
            const year = Number(text);
            if (year >= min && year <= max) return text;
        }
    }
    errors.push(message);
    return '';
}

function readNumber(value: unknown, min: number, max: number, message: string, errors: string[]): number {
    if (isNumberInRange(value, min, max)) return value;
    errors.push(message);
    return 0;
}

function parseId(raw: unknown): number {
    if (typeof raw !== 'string' || !/^[1-9]\d*$/.test(raw)) {
        throw new HttpError(400, 'Identifiant de jeu invalide');
    }
    const id = Number(raw);
    if (!Number.isSafeInteger(id)) {
        throw new HttpError(400, 'Identifiant de jeu invalide');
    }
    return id;
}

function validateGameInput(body: unknown): CreateGameInput {
    if (!isPlainObject(body)) {
        throw new HttpError(400, 'Données invalides', [
            'Le corps doit être un objet JSON (Content-Type: application/json)',
        ]);
    }

    const errors: string[] = [];

    const title = readText(body.title, 'Le titre est obligatoire (texte non vide)', errors);
    const editor = readText(body.editor, "L'éditeur est obligatoire (texte non vide)", errors);
    const releaseYear = readYearText(
        body.releaseYear,
        1950,
        2100,
        'L\'année de sortie doit être un texte de 4 chiffres compris entre 1950 et 2100 (ex. "2022")',
        errors,
    );
    const genre = readText(body.genre, 'Le genre est obligatoire (texte non vide)', errors);
    const rating = readNumber(
        body.rating,
        0,
        10,
        'La note doit être un nombre compris entre 0 et 10',
        errors,
    );

    if (errors.length > 0) {
        throw new HttpError(400, 'Données invalides', errors);
    }

    return { title, editor, releaseYear, genre, rating };
}

export function listGames(): Game[] {
    return repository.findAll();
}

export function getGame(rawId: unknown): Game {
    const game = repository.findById(parseId(rawId));
    if (!game) throw new HttpError(404, 'Jeu introuvable');
    return game;
}

export function createGame(body: unknown): Game {
    return repository.insert(validateGameInput(body));
}

export function updateGame(rawId: unknown, body: unknown): Game {
    const id = parseId(rawId);
    if (!repository.findById(id)) throw new HttpError(404, 'Jeu introuvable');
    const input = validateGameInput(body);
    if (!repository.update(id, input)) throw new HttpError(404, 'Jeu introuvable');
    const updated = repository.findById(id);
    if (!updated) throw new HttpError(404, 'Jeu introuvable');
    return updated;
}

export function deleteGame(rawId: unknown): void {
    const id = parseId(rawId);
    if (!repository.remove(id)) throw new HttpError(404, 'Jeu introuvable');
}