import type {Request, Response} from 'express';
import * as service from '../services/game.services.js';

type IdParams = {id: string};

export function list(_req: Request, res: Response) {
    res.status(200).json(service.listGames());
}

export function getOne(req: Request<IdParams>, res: Response) {
    res.status(200).json(service.getGame(req.params.id));
}

export function create(req: Request, res: Response) {
    res.status(201).json(service.createGame(req.body));
}

export function update(req: Request<IdParams>, res: Response) {
    res.status(200).json(service.updateGame(req.params.id, req.body));
}

export function remove(req: Request<IdParams>, res: Response) {
    service.deleteGame(req.params.id);
    res.status(204).send();
}