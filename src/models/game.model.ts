export interface Game {
  id: number;
  title: string;
  editor: string;
  releaseYear: string;
  genre: string;
  rating: number;
}

export interface CreateGameInput {
  title: string;
  editor: string;
  releaseYear: string;
  genre: string;
  rating: number;
}