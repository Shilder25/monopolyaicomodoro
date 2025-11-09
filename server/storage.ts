import { type GameState, type Player, GameStatus, MONOPOLY_BOARD, PlayerToken, PlayerTokenType } from "@shared/schema";
import { randomUUID } from "crypto";

const ALL_TOKENS: PlayerTokenType[] = [
  PlayerToken.CAR,
  PlayerToken.SHIP,
  PlayerToken.DOG,
  PlayerToken.CAT,
  PlayerToken.CROWN,
  PlayerToken.ZAP,
];

function getAvailableToken(existingPlayers: Player[]): PlayerTokenType {
  const usedTokens = new Set(existingPlayers.map(p => p.token));
  return ALL_TOKENS.find(token => !usedTokens.has(token)) || PlayerToken.CAR;
}

export interface IStorage {
  // Game operations
  createGame(hostPlayerName: string): Promise<{ game: GameState; playerId: string }>;
  getGame(gameId: string): Promise<GameState | undefined>;
  getAllGames(): Promise<GameState[]>;
  updateGame(gameId: string, updates: Partial<GameState>): Promise<GameState | undefined>;
  addPlayerToGame(gameId: string, playerName: string, playerType: Player["type"]): Promise<{ game: GameState; playerId: string } | undefined>;
  setPlayerToken(gameId: string, playerId: string, token: PlayerTokenType): Promise<GameState | undefined>;
  rollDice(gameId: string, playerId: string): Promise<GameState | undefined>;
  buyProperty(gameId: string, playerId: string): Promise<GameState | undefined>;
  passProperty(gameId: string, playerId: string): Promise<GameState | undefined>;
  payRent(gameId: string, playerId: string): Promise<GameState | undefined>;
  endTurn(gameId: string, playerId: string): Promise<GameState | undefined>;
}

export class MemStorage implements IStorage {
  private games: Map<string, GameState>;

  constructor() {
    this.games = new Map();
  }

  async createGame(hostPlayerName: string): Promise<{ game: GameState; playerId: string }> {
    const gameId = randomUUID();
    const playerId = randomUUID();
    
    const playerColors = ["#E74C3C", "#3498DB", "#2ECC71", "#F39C12"];
    
    const player: Player = {
      id: playerId,
      name: hostPlayerName,
      type: "human",
      token: PlayerToken.CAR, // First player gets the car by default
      cash: 1500,
      position: 0,
      properties: [],
      inJail: false,
      jailTurns: 0,
      isBankrupt: false,
      color: playerColors[0],
      hasCompletedFirstLap: false,
    };

    const propertyOwnership: Record<number, string | null> = {};
    MONOPOLY_BOARD.forEach((space) => {
      if (space.price !== undefined) {
        propertyOwnership[space.id] = null;
      }
    });

    const game: GameState = {
      id: gameId,
      status: GameStatus.WAITING,
      currentPlayerIndex: 0,
      players: [player],
      diceRoll: null,
      lastAction: "Game created",
      turnNumber: 1,
      propertyOwnership,
      createdAt: new Date().toISOString(),
    };

    this.games.set(gameId, game);
    return { game, playerId };
  }

  async getGame(gameId: string): Promise<GameState | undefined> {
    return this.games.get(gameId);
  }

  async getAllGames(): Promise<GameState[]> {
    return Array.from(this.games.values());
  }

  async updateGame(gameId: string, updates: Partial<GameState>): Promise<GameState | undefined> {
    const game = this.games.get(gameId);
    if (!game) return undefined;

    const updatedGame = { ...game, ...updates };
    this.games.set(gameId, updatedGame);
    return updatedGame;
  }

  async addPlayerToGame(
    gameId: string,
    playerName: string,
    playerType: Player["type"]
  ): Promise<{ game: GameState; playerId: string } | undefined> {
    const game = this.games.get(gameId);
    if (!game || game.players.length >= 4 || game.status !== GameStatus.WAITING) {
      return undefined;
    }

    const playerId = randomUUID();
    const playerColors = ["#E74C3C", "#3498DB", "#2ECC71", "#F39C12"];
    
    const newPlayer: Player = {
      id: playerId,
      name: playerName,
      type: playerType,
      token: getAvailableToken(game.players),
      cash: 1500,
      position: 0,
      properties: [],
      inJail: false,
      jailTurns: 0,
      isBankrupt: false,
      color: playerColors[game.players.length],
      hasCompletedFirstLap: false,
    };

    game.players.push(newPlayer);
    this.games.set(gameId, game);
    
    return { game, playerId };
  }

  async setPlayerToken(gameId: string, playerId: string, token: PlayerTokenType): Promise<GameState | undefined> {
    const game = this.games.get(gameId);
    if (!game || game.status !== GameStatus.WAITING) return undefined;

    const player = game.players.find(p => p.id === playerId);
    if (!player) return undefined;

    // Check if token is already taken by another player
    const tokenTaken = game.players.some(p => p.id !== playerId && p.token === token);
    if (tokenTaken) return undefined;

    player.token = token;
    this.games.set(gameId, game);
    return game;
  }

  async rollDice(gameId: string, playerId: string): Promise<GameState | undefined> {
    const game = this.games.get(gameId);
    if (!game) return undefined;

    const currentPlayer = game.players[game.currentPlayerIndex];
    if (currentPlayer.id !== playerId || currentPlayer.isBankrupt) return undefined;

    const dice1 = Math.floor(Math.random() * 6) + 1;
    const dice2 = Math.floor(Math.random() * 6) + 1;
    const total = dice1 + dice2;

    const oldPosition = currentPlayer.position;
    currentPlayer.position = (currentPlayer.position + total) % 40;
    
    if (currentPlayer.position < oldPosition) {
      currentPlayer.cash += 200;
      currentPlayer.hasCompletedFirstLap = true;  // Mark that player has completed first lap
      game.lastAction = `${currentPlayer.name} passed GO and collected $200`;
    }

    game.diceRoll = [dice1, dice2];
    
    const landedSpace = MONOPOLY_BOARD[currentPlayer.position];
    const owner = game.propertyOwnership[landedSpace.id];
    
    let shouldAutoEndTurn = false;
    
    // Handle special spaces
    if (landedSpace.type === "gotojail") {
      // Go to Jail - move player to position 10 (jail)
      currentPlayer.position = 10;
      currentPlayer.inJail = true;
      currentPlayer.jailTurns = 0;
      game.lastAction = `${currentPlayer.name} rolled ${dice1} + ${dice2} = ${total} and went to JAIL!`;
      shouldAutoEndTurn = true;
    } else if (landedSpace.type === "tax") {
      // Tax spaces - Income Tax ($200 at position 4) or Luxury Tax ($100 at position 38)
      const taxAmount = landedSpace.position === 4 ? 200 : 100;
      const taxName = landedSpace.position === 4 ? "Income Tax" : "Luxury Tax";
      currentPlayer.cash -= taxAmount;
      
      if (currentPlayer.cash < 0) {
        currentPlayer.isBankrupt = true;
        game.lastAction = `${currentPlayer.name} went bankrupt paying $${taxAmount} ${taxName}!`;
      } else {
        game.lastAction = `${currentPlayer.name} rolled ${dice1} + ${dice2} = ${total}, landed on ${taxName} and paid $${taxAmount}`;
      }
      shouldAutoEndTurn = true;
    } else if (owner && owner !== playerId) {
      const ownerPlayer = game.players.find((p) => p.id === owner);
      if (ownerPlayer && landedSpace.rent && landedSpace.rent.length > 0) {
        const rentAmount = landedSpace.rent[0];
        currentPlayer.cash -= rentAmount;
        ownerPlayer.cash += rentAmount;
        
        if (currentPlayer.cash < 0) {
          currentPlayer.isBankrupt = true;
          game.lastAction = `${currentPlayer.name} went bankrupt! (landed on ${landedSpace.name}, paid $${rentAmount} rent to ${ownerPlayer.name})`;
        } else {
          game.lastAction = `${currentPlayer.name} rolled ${dice1} + ${dice2} = ${total}, landed on ${landedSpace.name} and paid $${rentAmount} rent to ${ownerPlayer.name}`;
        }
        shouldAutoEndTurn = true; // Auto-end after paying rent
      }
    } else {
      game.lastAction = `${currentPlayer.name} rolled ${dice1} + ${dice2} = ${total} and landed on ${landedSpace.name}`;
      
      // Auto-end turn if landed on a non-purchasable space
      if (!landedSpace.price) {
        shouldAutoEndTurn = true;
      }
    }
    
    // Auto-end turn if player is bankrupt or no actions available
    if (shouldAutoEndTurn || currentPlayer.isBankrupt) {
      game.currentPlayerIndex = (game.currentPlayerIndex + 1) % game.players.length;
      game.turnNumber++;
      game.diceRoll = null;
      
      // Skip bankrupt players
      while (game.players[game.currentPlayerIndex].isBankrupt && game.players.filter((p) => !p.isBankrupt).length > 1) {
        game.currentPlayerIndex = (game.currentPlayerIndex + 1) % game.players.length;
      }
      
      // Check if only one player remains
      const activePlayers = game.players.filter((p) => !p.isBankrupt);
      if (activePlayers.length === 1) {
        game.status = GameStatus.FINISHED;
        game.lastAction = `${activePlayers[0].name} won the game!`;
      }
    }
    
    this.games.set(gameId, game);
    return game;
  }

  async buyProperty(gameId: string, playerId: string): Promise<GameState | undefined> {
    const game = this.games.get(gameId);
    if (!game) return undefined;

    const currentPlayer = game.players[game.currentPlayerIndex];
    if (currentPlayer.id !== playerId || currentPlayer.isBankrupt) return undefined;

    // First round rule: Players cannot buy properties until they complete their first lap
    if (!currentPlayer.hasCompletedFirstLap) {
      game.lastAction = `${currentPlayer.name} cannot buy property yet - must complete first lap around the board`;
      this.games.set(gameId, game);
      return game;
    }

    const property = MONOPOLY_BOARD[currentPlayer.position];
    if (!property.price || game.propertyOwnership[property.id]) return undefined;

    if (currentPlayer.cash < property.price) {
      game.lastAction = `${currentPlayer.name} cannot afford ${property.name}`;
      this.games.set(gameId, game);
      return game;
    }

    currentPlayer.cash -= property.price;
    currentPlayer.properties.push(property.id);
    game.propertyOwnership[property.id] = playerId;
    game.lastAction = `${currentPlayer.name} bought ${property.name} for $${property.price}`;

    if (currentPlayer.cash < 0) {
      currentPlayer.isBankrupt = true;
      game.lastAction = `${currentPlayer.name} went bankrupt after buying ${property.name}`;
    }

    this.games.set(gameId, game);
    return game;
  }

  async passProperty(gameId: string, playerId: string): Promise<GameState | undefined> {
    const game = this.games.get(gameId);
    if (!game) return undefined;

    const currentPlayer = game.players[game.currentPlayerIndex];
    if (currentPlayer.id !== playerId || currentPlayer.isBankrupt) return undefined;

    const property = MONOPOLY_BOARD[currentPlayer.position];
    game.lastAction = `${currentPlayer.name} passed on buying ${property.name}`;

    // End turn automatically after passing
    let nextPlayerIndex = (game.currentPlayerIndex + 1) % game.players.length;
    
    while (game.players[nextPlayerIndex].isBankrupt) {
      nextPlayerIndex = (nextPlayerIndex + 1) % game.players.length;
      
      if (nextPlayerIndex === game.currentPlayerIndex) {
        const activePlayers = game.players.filter((p) => !p.isBankrupt);
        if (activePlayers.length <= 1) {
          game.status = GameStatus.FINISHED;
          game.lastAction = activePlayers.length === 1 
            ? `${activePlayers[0].name} wins!` 
            : "Game over - no active players";
          this.games.set(gameId, game);
          return game;
        }
        break;
      }
    }

    game.currentPlayerIndex = nextPlayerIndex;
    game.diceRoll = null;
    
    if (game.currentPlayerIndex === 0) {
      game.turnNumber += 1;
    }

    const nextPlayer = game.players[game.currentPlayerIndex];
    game.lastAction = `${currentPlayer.name} passed on buying ${property.name}. ${nextPlayer.name}'s turn`;

    this.games.set(gameId, game);
    return game;
  }

  async payRent(gameId: string, playerId: string): Promise<GameState | undefined> {
    const game = this.games.get(gameId);
    if (!game) return undefined;

    const currentPlayer = game.players[game.currentPlayerIndex];
    if (currentPlayer.id !== playerId || currentPlayer.isBankrupt) return undefined;

    const property = MONOPOLY_BOARD[currentPlayer.position];
    const ownerId = game.propertyOwnership[property.id];
    
    if (!ownerId || ownerId === playerId) {
      game.lastAction = `No rent to pay`;
      this.games.set(gameId, game);
      return game;
    }

    const owner = game.players.find((p) => p.id === ownerId);
    if (!owner || !property.rent || property.rent.length === 0) {
      this.games.set(gameId, game);
      return game;
    }

    const rentAmount = property.rent[0];
    currentPlayer.cash -= rentAmount;
    owner.cash += rentAmount;

    if (currentPlayer.cash < 0) {
      currentPlayer.isBankrupt = true;
      game.lastAction = `${currentPlayer.name} went bankrupt paying $${rentAmount} rent to ${owner.name} for ${property.name}`;
    } else {
      game.lastAction = `${currentPlayer.name} paid $${rentAmount} rent to ${owner.name} for ${property.name}`;
    }

    this.games.set(gameId, game);
    return game;
  }

  async endTurn(gameId: string, playerId: string): Promise<GameState | undefined> {
    const game = this.games.get(gameId);
    if (!game) return undefined;

    const currentPlayer = game.players[game.currentPlayerIndex];
    if (currentPlayer.id !== playerId) return undefined;

    let nextPlayerIndex = (game.currentPlayerIndex + 1) % game.players.length;
    
    while (game.players[nextPlayerIndex].isBankrupt) {
      nextPlayerIndex = (nextPlayerIndex + 1) % game.players.length;
      
      if (nextPlayerIndex === game.currentPlayerIndex) {
        const activePlayers = game.players.filter((p) => !p.isBankrupt);
        if (activePlayers.length <= 1) {
          game.status = GameStatus.FINISHED;
          game.lastAction = activePlayers.length === 1 
            ? `${activePlayers[0].name} wins!` 
            : "Game over - no active players";
          this.games.set(gameId, game);
          return game;
        }
        break;
      }
    }

    game.currentPlayerIndex = nextPlayerIndex;
    game.diceRoll = null;
    
    if (game.currentPlayerIndex === 0) {
      game.turnNumber += 1;
    }

    const nextPlayer = game.players[game.currentPlayerIndex];
    game.lastAction = `${nextPlayer.name}'s turn`;

    this.games.set(gameId, game);
    return game;
  }
}

export const storage = new MemStorage();
