import { Car, Ship, Dog, Cat, Crown, Zap } from "lucide-react";
import { PlayerTokenType, PlayerToken, Player } from "@shared/schema";
import { LucideIcon } from "lucide-react";
import carImage from "@assets/Car_1761964694005.png";
import shipImage from "@assets/Ship_1761952863878.png";
import dogImage from "@assets/Dog_1761952863878.png";
import catImage from "@assets/Cat_1761952863878.png";
import crownImage from "@assets/Crown_1761952889029.png";
import lightningImage from "@assets/Ligthning_1761952863877.png";
import openaiLogo from "@assets/gpt1_1761949961080.png";
import geminiLogo from "@assets/Gemini1_1761950117655.png";
import claudeLogo from "@assets/Claude1_1761950254065.png";
import grokLogo from "@assets/Grok1_1761950348904.png";

export interface TokenInfo {
  type: PlayerTokenType;
  icon: LucideIcon;
  name: string;
  color: string;
  image: string;
}

export const TOKEN_INFO: Record<PlayerTokenType, Omit<TokenInfo, 'type'>> = {
  [PlayerToken.CAR]: {
    icon: Car,
    name: "Car",
    color: "#E63946", // Red
    image: carImage,
  },
  [PlayerToken.SHIP]: {
    icon: Ship,
    name: "Ship",
    color: "#457B9D", // Blue
    image: shipImage,
  },
  [PlayerToken.DOG]: {
    icon: Dog,
    name: "Dog",
    color: "#F77F00", // Orange
    image: dogImage,
  },
  [PlayerToken.CAT]: {
    icon: Cat,
    name: "Cat",
    color: "#06A77D", // Green
    image: catImage,
  },
  [PlayerToken.CROWN]: {
    icon: Crown,
    name: "Crown",
    color: "#9B59B6", // Purple
    image: crownImage,
  },
  [PlayerToken.ZAP]: {
    icon: Zap,
    name: "Lightning",
    color: "#F1C40F", // Yellow
    image: lightningImage,
  },
};

export function getPlayerTokenIcon(token: PlayerTokenType): LucideIcon {
  return TOKEN_INFO[token].icon;
}

export function getPlayerTokenColor(token: PlayerTokenType): string {
  return TOKEN_INFO[token].color;
}

export function getPlayerTokenName(token: PlayerTokenType): string {
  return TOKEN_INFO[token].name;
}

export function getPlayerTokenImage(token: PlayerTokenType): string {
  return TOKEN_INFO[token].image;
}

export interface PlayerDisplayInfo {
  image: string;
  isAI: boolean;
}

/**
 * Returns the appropriate display image for a player.
 * AI players show their provider logo, human players show their metallic token.
 */
export function getPlayerDisplayImage(player: Player): PlayerDisplayInfo {
  if (player.type === "ai_openai") {
    return { image: openaiLogo, isAI: true };
  } else if (player.type === "ai_gemini") {
    return { image: geminiLogo, isAI: true };
  } else if (player.type === "ai_claude") {
    return { image: claudeLogo, isAI: true };
  } else if (player.type === "ai_grok") {
    return { image: grokLogo, isAI: true };
  } else {
    // Human player - use metallic token image
    return { image: TOKEN_INFO[player.token].image, isAI: false };
  }
}

export const ALL_TOKENS: PlayerTokenType[] = Object.values(PlayerToken);
