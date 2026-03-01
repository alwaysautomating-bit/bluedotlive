
export interface MusicEvent {
  id: string;
  title: string;
  venue: string;
  date: string;
  time?: string;
  genre: string;
  priceRange: string;
  description: string;
  url?: string;
}

export interface SearchParams {
  location: string;
  radius: number;
  genre: string;
  price: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}
