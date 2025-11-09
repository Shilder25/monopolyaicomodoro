import { useEffect, useRef, useState } from "react";
import { GameState } from "@shared/schema";

interface WebSocketMessage {
  type: string;
  game?: GameState;
  action?: string;
  reasoning?: string;
}

export function useWebSocket(gameId: string | null) {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    if (!gameId) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const host = window.location.host;
    const playerId = localStorage.getItem("playerId") || "";
    const ws = new WebSocket(`${protocol}//${host}/ws`);

    ws.onopen = () => {
      console.log("WebSocket connected, sending join message");
      ws.send(JSON.stringify({ type: "join", gameId, playerId }));
      setIsConnected(true);
    };

    ws.onmessage = (event) => {
      try {
        const data: WebSocketMessage = JSON.parse(event.data);
        console.log("[WS Client] Received message type:", data.type);

        if (data.type === "game_update" || data.type === "ai_move" || data.type === "player_joined" || data.type === "player_updated" || data.type === "game_state" || data.type === "game_started") {
          if (data.game) {
            console.log("[WS Client] Updating game state, turn:", data.game.turnNumber, "current player:", data.game.currentPlayerIndex);
            setGameState(data.game);
          }
        }
      } catch (error) {
        console.error("[WS Client] Failed to parse WebSocket message:", error);
      }
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    ws.onclose = () => {
      console.log("WebSocket disconnected");
      setIsConnected(false);
    };

    wsRef.current = ws;

    return () => {
      ws.close();
    };
  }, [gameId]);

  return { gameState, isConnected, setGameState };
}
