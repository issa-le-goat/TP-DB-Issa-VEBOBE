export interface Game {
  id: number;
  title: string;
  editor: string;
  release_year: string;
  genre: string;
  rating: number;
}

export interface CreateGameInput {
  title: string;
  editor: string;
  release_year: string;
  genre: string;
  rating: number;
}