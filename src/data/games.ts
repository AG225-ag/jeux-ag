export type GameOffer = {
  store: string;
  platform: string;
  price: number;
  regularPrice: number;
};

export type GameDeal = {
  id: string;
  title: string;
  genre: string;
  description: string;
  artwork: string;
  accent: string;
  offers: GameOffer[];
  priceHistory: number[];
};

export const PLATFORMS = ["PC", "PlayStation", "Xbox", "Switch"] as const;
export const GENRES = ["Action", "Aventure", "Indé", "RPG", "Course"] as const;

export const DEMO_GAMES: GameDeal[] = [
  {
    id: "hades",
    title: "Hades",
    genre: "Action",
    description:
      "Défie le dieu des morts dans ce rogue-like nerveux où chaque tentative raconte une nouvelle histoire.",
    artwork: "✦",
    accent: "#8e4c49",
    offers: [
      { store: "Steam", platform: "PC", price: 12.49, regularPrice: 24.99 },
      { store: "Nintendo eShop", platform: "Switch", price: 12.49, regularPrice: 24.99 },
      { store: "PlayStation Store", platform: "PlayStation", price: 14.99, regularPrice: 24.99 },
    ],
    priceHistory: [21.99, 18.99, 16.49, 18.99, 14.99, 12.49],
  },
  {
    id: "cyberpunk",
    title: "Cyberpunk 2077",
    genre: "RPG",
    description:
      "Explore Night City, une mégapole futuriste où chaque choix façonne ton histoire.",
    artwork: "⟡",
    accent: "#b79235",
    offers: [
      { store: "Steam", platform: "PC", price: 29.99, regularPrice: 59.99 },
      { store: "Xbox Store", platform: "Xbox", price: 27.99, regularPrice: 59.99 },
      { store: "PlayStation Store", platform: "PlayStation", price: 34.99, regularPrice: 69.99 },
    ],
    priceHistory: [49.99, 39.99, 34.99, 39.99, 29.99, 27.99],
  },
  {
    id: "stardew",
    title: "Stardew Valley",
    genre: "Indé",
    description:
      "Reprends une ferme, rencontre ses habitants et construis tranquillement ta nouvelle vie.",
    artwork: "❋",
    accent: "#638957",
    offers: [
      { store: "Steam", platform: "PC", price: 10.49, regularPrice: 13.99 },
      { store: "Nintendo eShop", platform: "Switch", price: 9.99, regularPrice: 13.99 },
      { store: "Xbox Store", platform: "Xbox", price: 9.99, regularPrice: 13.99 },
    ],
    priceHistory: [13.99, 11.19, 13.99, 10.49, 13.99, 9.99],
  },
  {
    id: "balatro",
    title: "Balatro",
    genre: "Indé",
    description:
      "Mélange poker et deck-building dans un jeu de cartes aussi malin qu'addictif.",
    artwork: "♠",
    accent: "#7651a5",
    offers: [
      { store: "Steam", platform: "PC", price: 12.59, regularPrice: 14.99 },
      { store: "Nintendo eShop", platform: "Switch", price: 12.59, regularPrice: 14.99 },
      { store: "PlayStation Store", platform: "PlayStation", price: 12.59, regularPrice: 14.99 },
    ],
    priceHistory: [14.99, 14.99, 13.49, 14.99, 12.59, 14.99],
  },
  {
    id: "ittakestwo",
    title: "It Takes Two",
    genre: "Aventure",
    description:
      "Une aventure coop inventive où deux joueurs doivent apprendre à avancer ensemble.",
    artwork: "♡",
    accent: "#bc6a76",
    offers: [
      { store: "Steam", platform: "PC", price: 7.99, regularPrice: 39.99 },
      { store: "PlayStation Store", platform: "PlayStation", price: 9.99, regularPrice: 39.99 },
      { store: "Xbox Store", platform: "Xbox", price: 7.99, regularPrice: 39.99 },
    ],
    priceHistory: [39.99, 15.99, 11.99, 19.99, 9.99, 7.99],
  },
  {
    id: "forza",
    title: "Forza Horizon 5",
    genre: "Course",
    description:
      "Prends le volant au Mexique dans un festival de course en monde ouvert.",
    artwork: "➤",
    accent: "#3d8e9b",
    offers: [
      { store: "Steam", platform: "PC", price: 29.99, regularPrice: 59.99 },
      { store: "Xbox Store", platform: "Xbox", price: 29.99, regularPrice: 59.99 },
    ],
    priceHistory: [59.99, 41.99, 35.99, 41.99, 32.99, 29.99],
  },
  {
    id: "dead-cells",
    title: "Dead Cells",
    genre: "Action",
    description:
      "Un roguevania précis et rapide, à explorer salle après salle et arme après arme.",
    artwork: "☄",
    accent: "#4776a8",
    offers: [
      { store: "Steam", platform: "PC", price: 12.49, regularPrice: 24.99 },
      { store: "Nintendo eShop", platform: "Switch", price: 12.49, regularPrice: 24.99 },
      { store: "PlayStation Store", platform: "PlayStation", price: 14.99, regularPrice: 24.99 },
    ],
    priceHistory: [24.99, 16.24, 19.99, 14.99, 17.49, 12.49],
  },
  {
    id: "celeste",
    title: "Celeste",
    genre: "Aventure",
    description:
      "Accompagne Madeline dans une ascension exigeante, touchante et pleine de secrets.",
    artwork: "▲",
    accent: "#5479b7",
    offers: [
      { store: "Steam", platform: "PC", price: 4.99, regularPrice: 19.99 },
      { store: "Nintendo eShop", platform: "Switch", price: 4.99, regularPrice: 19.99 },
      { store: "Xbox Store", platform: "Xbox", price: 4.99, regularPrice: 19.99 },
    ],
    priceHistory: [19.99, 9.99, 7.99, 9.99, 5.99, 4.99],
  },
];
