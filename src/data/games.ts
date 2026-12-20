export type GameOffer = {
  store: string;
  platform: string;
  price: number;
  regularPrice: number;
  currency: string;
  url: string;
};

export type GameDeal = {
  id: string;
  title: string;
  genre: string;
  description: string;
  artwork: string;
  accent: string;
  offers: GameOffer[];
  imageUrl: string | null;
  isFree: boolean;
  updatedAt: number;
};

export const PLATFORMS = ["PC"] as const;
