import { GameState, PlayerTokenType } from "@shared/schema";

export const gameApi = {
  async createGame(playerName: string): Promise<{ gameId: string; playerId: string; game: GameState }> {
    const response = await fetch("/api/games/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerName }),
    });

    if (!response.ok) {
      throw new Error("Failed to create game");
    }

    return response.json();
  },

  async joinGame(gameId: string, playerName: string, playerType?: "human" | "ai_openai" | "ai_claude" | "ai_gemini" | "ai_grok"): Promise<{ game: GameState; playerId: string }> {
    const response = await fetch("/api/games/join", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gameId, playerName, playerType }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: "Failed to join game" }));
      throw new Error(errorData.error || "Failed to join game");
    }

    return response.json();
  },

  async getGame(gameId: string): Promise<GameState> {
    const response = await fetch(`/api/games/${gameId}`);

    if (!response.ok) {
      throw new Error("Game not found");
    }

    return response.json();
  },

  async getAllGames(): Promise<GameState[]> {
    const response = await fetch("/api/games");

    if (!response.ok) {
      throw new Error("Failed to fetch games");
    }

    return response.json();
  },

  async startGame(gameId: string): Promise<GameState> {
    const response = await fetch(`/api/games/${gameId}/start`, {
      method: "POST",
    });

    if (!response.ok) {
      throw new Error("Failed to start game");
    }

    return response.json();
  },

  async executeAction(
    gameId: string,
    playerId: string,
    action: "roll" | "buy" | "pass" | "payrent" | "endturn"
  ): Promise<GameState> {
    const response = await fetch("/api/games/action", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gameId, playerId, action }),
    });

    if (!response.ok) {
      throw new Error("Action failed");
    }

    return response.json();
  },

  async triggerAIMove(gameId: string): Promise<{ game: GameState; decision: any }> {
    const response = await fetch(`/api/games/${gameId}/ai-move`, {
      method: "POST",
    });

    if (!response.ok) {
      throw new Error("AI move failed");
    }

    return response.json();
  },

  async setPlayerToken(gameId: string, playerId: string, token: PlayerTokenType): Promise<GameState> {
    const response = await fetch(`/api/games/${gameId}/player/${playerId}/token`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: "Failed to set player token" }));
      throw new Error(errorData.error || "Failed to set player token");
    }

    return response.json();
  },
};
