import * as repository from '../repositories/game.repository.js';
import type {Game, CreateGameInput} from '../models/game.model.js';

export class HttpError extends Error {
    constructor(public status: number, message: string, public details?: string[]) {
        super(message);
        this.name = 'HttpError';
    }
}

// Regex stricte : refuse "1e2", " 3 ", "03", "-1", "3abc", "".
function parseId(raw: string): number {
    if (!/^[1-9]\d*$/.test(raw)) {
        throw new HttpError(400, 'Identifiant de jeu invalide');
    }
    const id = Number(raw);
    if (!Number.isSafeInteger(id)) {
        throw new HttpError(400, 'Identifiant de jeu invalide');
    }
    return id;
}

function isNonEmptyText(value: unknown): value is string {
    return typeof value === 'string' && value.trim() !== '';
}

// Valide les données réellement reçues (TypeScript ne vérifie rien à l'exécution).
function validateGameInput(body: unknown): CreateGameInput {
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
        throw new HttpError(400, 'Données invalides', [
            'Le corps doit être un objet JSON (Content-Type: application/json)',
        ]);
    }
    const data = body as Record<string, unknown>;
    const errors: string[] = [];

    if (!isNonEmptyText(data.title)) errors.push('Le titre est obligatoire');
    if (!isNonEmptyText(data.editor)) errors.push("L'éditeur est obligatoire");
    if (!isNonEmptyText(data.genre)) errors.push('Le genre est obligatoire');

    // typeof number : refuse l'année envoyée sous forme de texte ("2022").
    if (typeof data.releaseYear !== 'number' || !Number.isInteger(data.releaseYear)
        || data.releaseYear < 1950 || data.releaseYear > 2100) {
        errors.push("L'année de sortie doit être un entier compris entre 1950 et 2100");
    }
    if (typeof data.rating !== 'number' || !Number.isFinite(data.rating)
        || data.rating < 0 || data.rating > 10) {
        errors.push('La note doit être comprise entre 0 et 10');
    }

    if (errors.length > 0) {
        throw new HttpError(400, 'Données invalides', errors);
    }
    return {
        title: (data.title as string).trim(),
        editor: (data.editor as string).trim(),
        releaseYear: data.releaseYear as string,
        genre: (data.genre as string).trim(),
        rating: data.rating as number,
    };
}

export function listGames(): Game[] {
    return repository.findAll();
}

export function getGame(rawId: string): Game {
    const game = repository.findById(parseId(rawId));
    if (!game) throw new HttpError(404, 'Jeu introuvable');
    return game;
}

export function createGame(body: unknown): Game {
    return repository.insert(validateGameInput(body));
}

// Ordre de l'énoncé : identifiant, existence, puis données.
export function updateGame(rawId: string, body: unknown): Game {
    const id = parseId(rawId);
    if (!repository.findById(id)) throw new HttpError(404, 'Jeu introuvable');
    const input = validateGameInput(body);
    repository.update(id, input);
    return repository.findById(id)!;
}

export function deleteGame(rawId: string): void {
    const id = parseId(rawId);
    if (!repository.remove(id)) throw new HttpError(404, 'Jeu introuvable');
}