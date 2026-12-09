import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express'
import { getAllGames, getGameById, createGame, updateGame, deleteGame} from '../repositories/game.repository.js';
import { HttpError } from '../services/game.services.js'

export const gameRoutes = Router();

gameRoutes.get('/', (_req: Request, res: Response, next: NextFunction) => {
    try {
        const games = getAllGames();
        res.status(200).json(games);
    } catch (err) {
        next(err);
    }
});

gameRoutes.get('/:id', (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            throw new HttpError(400, 'Identifiant de jeu invalide');
        }
        const game = getGameById(id);
        if (!game) {
            throw new HttpError(404, 'Jeu introuvable');
        }
        res.status(200).json(game);
    } catch (err) {
        next(err);
    }
})

gameRoutes.post('/', (req: Request, res: Response, next: NextFunction) => {
    try {
        if (!req.is('application/json') || typeof req.body !== 'object' || req.body === null || Array.isArray(req.body)) {
            throw new HttpError(400, 'Corps de requête JSON invalide');
        }
        const createdGame = createGame(req.body);
        res.status(201).json(createdGame);
    } catch (err) {
        next(err);
    }
});

gameRoutes.put('/:id', (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            throw new HttpError(400, 'Identifiant de jeu invalide');
        }
        if (!req.is('application/json') || typeof req.body !== 'object' || req.body === null || Array.isArray(req.body)) {
            throw new HttpError(400, 'Corps de requête JSON invalide');
        }
        const updatedGame = updateGame(id, req.body);

        if (!updatedGame) {
            throw new HttpError(404, 'Jeu introuvable');
        }
        res.status(200).json(updatedGame);
    } catch (err) {
        next(err);
    }
});

gameRoutes.delete('/:id', (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            throw new HttpError(400, 'Identifiant de jeu invalide');
        }

        const deleted = deleteGame(id);

        if (!deleted) {
            throw new HttpError(404, 'Jeu introuvable');
        }
        res.status(204).send();
    } catch (err) {
        next(err);
    }
});