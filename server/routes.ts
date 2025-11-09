import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { createGameSchema, joinGameSchema, gameActionSchema, GameStatus, PlayerTokenType } from "@shared/schema";
import { getAIPlayerDecision } from "./ai-player";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  // WebSocket connection map: gameId -> Set<WebSocket>
  const gameConnections = new Map<string, Set<WebSocket>>();
  // WebSocket to player info map
  const wsToPlayer = new Map<WebSocket, { gameId: string; playerId: string }>();

  // Broadcast to all players in a game
  function broadcastToGame(gameId: string, message: any) {
    const connections = gameConnections.get(gameId);
    console.log(`[WS] Broadcasting to game ${gameId}, found ${connections?.size || 0} connections`);
    if (connections) {
      const data = JSON.stringify(message);
      connections.forEach((ws) => {
        if (ws.readyState === WebSocket.OPEN) {
          console.log(`[WS] Sending message type: ${message.type}`);
          ws.send(data);
        }
      });
    }
  }

  // WebSocket connection handler
  wss.on("connection", (ws) => {
    console.log("WebSocket client connected");

    ws.on("message", async (data) => {
      try {
        const message = JSON.parse(data.toString());

        if (message.type === "join") {
          const { gameId, playerId } = message;
          console.log(`[WS] Player ${playerId} joining game ${gameId}`);
          
          if (!gameConnections.has(gameId)) {
            gameConnections.set(gameId, new Set());
          }
          gameConnections.get(gameId)!.add(ws);
          wsToPlayer.set(ws, { gameId, playerId });
          console.log(`[WS] Total connections for game ${gameId}: ${gameConnections.get(gameId)!.size}`);

          const game = await storage.getGame(gameId);
          if (game) {
            ws.send(JSON.stringify({ type: "game_state", game }));
          }
        }
      } catch (error) {
        console.error("WebSocket message error:", error);
      }
    });

    ws.on("close", () => {
      const playerInfo = wsToPlayer.get(ws);
      if (playerInfo) {
        const { gameId } = playerInfo;
        const connections = gameConnections.get(gameId);
        if (connections) {
          connections.delete(ws);
          if (connections.size === 0) {
            gameConnections.delete(gameId);
          }
        }
        wsToPlayer.delete(ws);
      }
    });
  });

  // API Routes

  // Create a new game
  app.post("/api/games/create", async (req, res) => {
    try {
      const data = createGameSchema.parse(req.body);
      const result = await storage.createGame(data.playerName);
      
      res.json({
        gameId: result.game.id,
        playerId: result.playerId,
        game: result.game,
      });
    } catch (error) {
      res.status(400).json({ error: "Invalid request" });
    }
  });

  // Join an existing game
  app.post("/api/games/join", async (req, res) => {
    try {
      const data = joinGameSchema.parse(req.body);
      const result = await storage.addPlayerToGame(data.gameId, data.playerName, data.playerType || "human");
      
      if (!result) {
        return res.status(404).json({ error: "Game not found or full" });
      }

      broadcastToGame(data.gameId, {
        type: "player_joined",
        game: result.game,
      });

      res.json({
        playerId: result.playerId,
        game: result.game,
      });
    } catch (error) {
      res.status(400).json({ error: "Invalid request" });
    }
  });

  // Set player token
  app.patch("/api/games/:gameId/player/:playerId/token", async (req, res) => {
    try {
      const { gameId, playerId } = req.params;
      const { token } = z.object({ token: z.string() }).parse(req.body);
      
      const game = await storage.setPlayerToken(gameId, playerId, token as PlayerTokenType);
      
      if (!game) {
        return res.status(400).json({ error: "Cannot set token - game not found, already started, or token taken" });
      }

      broadcastToGame(gameId, {
        type: "player_updated",
        game,
      });

      res.json(game);
    } catch (error) {
      res.status(400).json({ error: "Invalid request" });
    }
  });

  // Get game state
  app.get("/api/games/:gameId", async (req, res) => {
    try {
      const game = await storage.getGame(req.params.gameId);
      if (!game) {
        return res.status(404).json({ error: "Game not found" });
      }
      res.json(game);
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  // Get all games
  app.get("/api/games", async (req, res) => {
    try {
      const games = await storage.getAllGames();
      res.json(games);
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  // Start game
  app.post("/api/games/:gameId/start", async (req, res) => {
    try {
      const game = await storage.updateGame(req.params.gameId, {
        status: GameStatus.IN_PROGRESS,
      });

      if (!game) {
        return res.status(404).json({ error: "Game not found" });
      }

      broadcastToGame(req.params.gameId, {
        type: "game_started",
        game,
      });

      res.json(game);
    } catch (error) {
      res.status(500).json({ error: "Server error" });
    }
  });

  // Game actions (roll, buy, endturn)
  app.post("/api/games/action", async (req, res) => {
    try {
      const data = gameActionSchema.parse(req.body);
      const { gameId, playerId, action } = data;
      console.log(`[API] Player ${playerId} executing action: ${action} in game ${gameId}`);

      let game;

      switch (action) {
        case "roll":
          game = await storage.rollDice(gameId, playerId);
          console.log(`[API] Roll dice result:`, game ? "success" : "failed");
          break;
        case "buy":
          game = await storage.buyProperty(gameId, playerId);
          break;
        case "pass":
          game = await storage.passProperty(gameId, playerId);
          break;
        case "payrent":
          game = await storage.payRent(gameId, playerId);
          break;
        case "endturn":
          game = await storage.endTurn(gameId, playerId);
          break;
        default:
          return res.status(400).json({ error: "Invalid action" });
      }

      if (!game) {
        return res.status(400).json({ error: "Action failed" });
      }

      broadcastToGame(gameId, {
        type: "game_update",
        game,
        action: data.action,
      });

      res.json(game);
    } catch (error) {
      res.status(400).json({ error: "Invalid request" });
    }
  });

  // AI player move - triggers AI to make a decision
  app.post("/api/games/:gameId/ai-move", async (req, res) => {
    try {
      const { gameId } = req.params;
      let game = await storage.getGame(gameId);

      if (!game) {
        return res.status(404).json({ error: "Game not found" });
      }

      const currentPlayer = game.players[game.currentPlayerIndex];

      if (currentPlayer.type === "human") {
        return res.status(400).json({ error: "Current player is not AI" });
      }

      const decision = await getAIPlayerDecision(game, currentPlayer.id);
      
      // Store AI thought in game state
      if (!game.aiThoughts) {
        game.aiThoughts = [];
      }
      game.aiThoughts.push({
        playerId: currentPlayer.id,
        playerName: currentPlayer.name,
        playerType: currentPlayer.type,
        thought: decision.reasoning,
        timestamp: new Date().toISOString()
      });
      // Keep only the last 20 thoughts
      if (game.aiThoughts.length > 20) {
        game.aiThoughts = game.aiThoughts.slice(-20);
      }
      await storage.updateGame(gameId, { aiThoughts: game.aiThoughts });

      let updatedGame;
      switch (decision.action) {
        case "roll":
          updatedGame = await storage.rollDice(gameId, currentPlayer.id);
          break;
        case "buy":
          updatedGame = await storage.buyProperty(gameId, currentPlayer.id);
          break;
        case "pass":
          updatedGame = await storage.passProperty(gameId, currentPlayer.id);
          break;
        case "payrent":
          updatedGame = await storage.payRent(gameId, currentPlayer.id);
          break;
        case "endturn":
          updatedGame = await storage.endTurn(gameId, currentPlayer.id);
          break;
        default:
          updatedGame = game;
      }

      if (updatedGame) {
        broadcastToGame(gameId, {
          type: "ai_move",
          game: updatedGame,
          action: decision.action,
          reasoning: decision.reasoning,
        });

        res.json({
          game: updatedGame,
          decision,
        });
      } else {
        res.status(400).json({ error: "AI move failed" });
      }
    } catch (error) {
      console.error("AI move error:", error);
      res.status(500).json({ error: "AI move failed" });
    }
  });

  return httpServer;
}
