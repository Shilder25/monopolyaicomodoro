import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Monopoly Property Colors
export const PropertyColor = {
  BROWN: "brown",
  LIGHT_BLUE: "lightblue",
  PINK: "pink",
  ORANGE: "orange",
  RED: "red",
  YELLOW: "yellow",
  GREEN: "green",
  DARK_BLUE: "darkblue",
  RAILROAD: "railroad",
  UTILITY: "utility",
  SPECIAL: "special",
} as const;

export type PropertyColorType = typeof PropertyColor[keyof typeof PropertyColor];

// Game Status
export const GameStatus = {
  WAITING: "waiting",
  IN_PROGRESS: "in_progress",
  FINISHED: "finished",
} as const;

export type GameStatusType = typeof GameStatus[keyof typeof GameStatus];

// Player Type
export const PlayerType = {
  HUMAN: "human",
  AI_OPENAI: "ai_openai",
  AI_CLAUDE: "ai_claude",
  AI_GEMINI: "ai_gemini",
  AI_GROK: "ai_grok",
} as const;

export type PlayerTypeEnum = typeof PlayerType[keyof typeof PlayerType];

// Player Token Types
export const PlayerToken = {
  CAR: "car",
  SHIP: "ship",
  DOG: "dog",
  CAT: "cat",
  CROWN: "crown",
  ZAP: "zap",
} as const;

export type PlayerTokenType = typeof PlayerToken[keyof typeof PlayerToken];

// Property Space Interface (40 spaces on Monopoly board)
export interface PropertySpace {
  id: number;
  name: string;
  type: "property" | "railroad" | "utility" | "tax" | "chance" | "community" | "go" | "jail" | "parking" | "gotojail";
  color?: PropertyColorType;
  price?: number;
  rent?: number[];
  houseCost?: number;
  mortgageValue?: number;
  position: number;
}

// Player interface for game state
export interface Player {
  id: string;
  name: string;
  type: PlayerTypeEnum;
  token: PlayerTokenType;
  cash: number;
  position: number;
  properties: number[];
  inJail: boolean;
  jailTurns: number;
  isBankrupt: boolean;
  color: string;
  avatar?: string;
  hasCompletedFirstLap?: boolean;  // Track if player has passed GO at least once
}

// Game state interface
export interface GameState {
  id: string;
  status: GameStatusType;
  currentPlayerIndex: number;
  players: Player[];
  diceRoll: [number, number] | null;
  lastAction: string;
  turnNumber: number;
  propertyOwnership: Record<number, string | null>;
  createdAt: string;
  aiThoughts?: Array<{
    playerId: string;
    playerName: string;
    playerType: string;
    thought: string;
    timestamp: string;
  }>;
}

// Insert schemas for validation
export const insertPlayerSchema = z.object({
  name: z.string().min(1).max(50),
  type: z.enum([
    PlayerType.HUMAN,
    PlayerType.AI_OPENAI,
    PlayerType.AI_CLAUDE,
    PlayerType.AI_GEMINI,
    PlayerType.AI_GROK,
  ]),
});

export const createGameSchema = z.object({
  playerName: z.string().min(1).max(50),
});

export const joinGameSchema = z.object({
  gameId: z.string(),
  playerName: z.string().min(1).max(50),
  playerType: z.enum([
    PlayerType.HUMAN,
    PlayerType.AI_OPENAI,
    PlayerType.AI_CLAUDE,
    PlayerType.AI_GEMINI,
    PlayerType.AI_GROK,
  ]).optional().default(PlayerType.HUMAN),
});

export const gameActionSchema = z.object({
  gameId: z.string(),
  playerId: z.string(),
  action: z.enum(["roll", "buy", "pass", "payrent", "endturn", "payjail", "usejailcard"]),
});

// Type exports
export type InsertPlayer = z.infer<typeof insertPlayerSchema>;
export type CreateGame = z.infer<typeof createGameSchema>;
export type JoinGame = z.infer<typeof joinGameSchema>;
export type GameAction = z.infer<typeof gameActionSchema>;

// Classic Monopoly Board Layout (40 spaces)
export const MONOPOLY_BOARD: PropertySpace[] = [
  { id: 0, name: "GO", type: "go", position: 0 },
  { id: 1, name: "Mediterranean Avenue", type: "property", color: PropertyColor.BROWN, price: 60, rent: [2, 10, 30, 90, 160, 250], houseCost: 50, mortgageValue: 30, position: 1 },
  { id: 2, name: "Community Chest", type: "community", position: 2 },
  { id: 3, name: "Baltic Avenue", type: "property", color: PropertyColor.BROWN, price: 60, rent: [4, 20, 60, 180, 320, 450], houseCost: 50, mortgageValue: 30, position: 3 },
  { id: 4, name: "Income Tax", type: "tax", position: 4 },
  { id: 5, name: "Reading Railroad", type: "railroad", color: PropertyColor.RAILROAD, price: 200, rent: [25, 50, 100, 200], mortgageValue: 100, position: 5 },
  { id: 6, name: "Oriental Avenue", type: "property", color: PropertyColor.LIGHT_BLUE, price: 100, rent: [6, 30, 90, 270, 400, 550], houseCost: 50, mortgageValue: 50, position: 6 },
  { id: 7, name: "Chance", type: "chance", position: 7 },
  { id: 8, name: "Vermont Avenue", type: "property", color: PropertyColor.LIGHT_BLUE, price: 100, rent: [6, 30, 90, 270, 400, 550], houseCost: 50, mortgageValue: 50, position: 8 },
  { id: 9, name: "Connecticut Avenue", type: "property", color: PropertyColor.LIGHT_BLUE, price: 120, rent: [8, 40, 100, 300, 450, 600], houseCost: 50, mortgageValue: 60, position: 9 },
  { id: 10, name: "Just Visiting / Jail", type: "jail", position: 10 },
  { id: 11, name: "St. Charles Place", type: "property", color: PropertyColor.PINK, price: 140, rent: [10, 50, 150, 450, 625, 750], houseCost: 100, mortgageValue: 70, position: 11 },
  { id: 12, name: "Electric Company", type: "utility", color: PropertyColor.UTILITY, price: 150, mortgageValue: 75, position: 12 },
  { id: 13, name: "States Avenue", type: "property", color: PropertyColor.PINK, price: 140, rent: [10, 50, 150, 450, 625, 750], houseCost: 100, mortgageValue: 70, position: 13 },
  { id: 14, name: "Virginia Avenue", type: "property", color: PropertyColor.PINK, price: 160, rent: [12, 60, 180, 500, 700, 900], houseCost: 100, mortgageValue: 80, position: 14 },
  { id: 15, name: "Pennsylvania Railroad", type: "railroad", color: PropertyColor.RAILROAD, price: 200, rent: [25, 50, 100, 200], mortgageValue: 100, position: 15 },
  { id: 16, name: "St. James Place", type: "property", color: PropertyColor.ORANGE, price: 180, rent: [14, 70, 200, 550, 750, 950], houseCost: 100, mortgageValue: 90, position: 16 },
  { id: 17, name: "Community Chest", type: "community", position: 17 },
  { id: 18, name: "Tennessee Avenue", type: "property", color: PropertyColor.ORANGE, price: 180, rent: [14, 70, 200, 550, 750, 950], houseCost: 100, mortgageValue: 90, position: 18 },
  { id: 19, name: "New York Avenue", type: "property", color: PropertyColor.ORANGE, price: 200, rent: [16, 80, 220, 600, 800, 1000], houseCost: 100, mortgageValue: 100, position: 19 },
  { id: 20, name: "Free Parking", type: "parking", position: 20 },
  { id: 21, name: "Kentucky Avenue", type: "property", color: PropertyColor.RED, price: 220, rent: [18, 90, 250, 700, 875, 1050], houseCost: 150, mortgageValue: 110, position: 21 },
  { id: 22, name: "Chance", type: "chance", position: 22 },
  { id: 23, name: "Indiana Avenue", type: "property", color: PropertyColor.RED, price: 220, rent: [18, 90, 250, 700, 875, 1050], houseCost: 150, mortgageValue: 110, position: 23 },
  { id: 24, name: "Illinois Avenue", type: "property", color: PropertyColor.RED, price: 240, rent: [20, 100, 300, 750, 925, 1100], houseCost: 150, mortgageValue: 120, position: 24 },
  { id: 25, name: "B&O Railroad", type: "railroad", color: PropertyColor.RAILROAD, price: 200, rent: [25, 50, 100, 200], mortgageValue: 100, position: 25 },
  { id: 26, name: "Atlantic Avenue", type: "property", color: PropertyColor.YELLOW, price: 260, rent: [22, 110, 330, 800, 975, 1150], houseCost: 150, mortgageValue: 130, position: 26 },
  { id: 27, name: "Ventnor Avenue", type: "property", color: PropertyColor.YELLOW, price: 260, rent: [22, 110, 330, 800, 975, 1150], houseCost: 150, mortgageValue: 130, position: 27 },
  { id: 28, name: "Water Works", type: "utility", color: PropertyColor.UTILITY, price: 150, mortgageValue: 75, position: 28 },
  { id: 29, name: "Marvin Gardens", type: "property", color: PropertyColor.YELLOW, price: 280, rent: [24, 120, 360, 850, 1025, 1200], houseCost: 150, mortgageValue: 140, position: 29 },
  { id: 30, name: "Go to Jail", type: "gotojail", position: 30 },
  { id: 31, name: "Pacific Avenue", type: "property", color: PropertyColor.GREEN, price: 300, rent: [26, 130, 390, 900, 1100, 1275], houseCost: 200, mortgageValue: 150, position: 31 },
  { id: 32, name: "North Carolina Avenue", type: "property", color: PropertyColor.GREEN, price: 300, rent: [26, 130, 390, 900, 1100, 1275], houseCost: 200, mortgageValue: 150, position: 32 },
  { id: 33, name: "Community Chest", type: "community", position: 33 },
  { id: 34, name: "Pennsylvania Avenue", type: "property", color: PropertyColor.GREEN, price: 320, rent: [28, 150, 450, 1000, 1200, 1400], houseCost: 200, mortgageValue: 160, position: 34 },
  { id: 35, name: "Short Line Railroad", type: "railroad", color: PropertyColor.RAILROAD, price: 200, rent: [25, 50, 100, 200], mortgageValue: 100, position: 35 },
  { id: 36, name: "Chance", type: "chance", position: 36 },
  { id: 37, name: "Park Place", type: "property", color: PropertyColor.DARK_BLUE, price: 350, rent: [35, 175, 500, 1100, 1300, 1500], houseCost: 200, mortgageValue: 175, position: 37 },
  { id: 38, name: "Luxury Tax", type: "tax", position: 38 },
  { id: 39, name: "Boardwalk", type: "property", color: PropertyColor.DARK_BLUE, price: 400, rent: [50, 200, 600, 1400, 1700, 2000], houseCost: 200, mortgageValue: 200, position: 39 },
];
