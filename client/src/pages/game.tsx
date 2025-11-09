import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { MonopolyBoard3D } from "@/components/game/MonopolyBoard3D";
import { MonopolyBoardClassic } from "@/components/game/MonopolyBoardClassic";
import { PlayerPanel } from "@/components/game/PlayerPanel";
import { DiceRoller } from "@/components/game/DiceRoller";
import { PropertyCard } from "@/components/game/PropertyCard";
import { EventLog } from "@/components/game/EventLog";
import { ControlPanel } from "@/components/game/ControlPanel";
import { ChatInterface } from "@/components/game/ChatInterface";
import { AIThoughtsPanel } from "@/components/game/AIThoughtsPanel";
import { MONOPOLY_BOARD, PropertySpace, Player, GameStatus } from "@shared/schema";
import { Home, Layers, Clock, Copy, Check } from "lucide-react";
import { GameHelpDialog } from "@/components/game/GameHelpDialog";
import { useWebSocket } from "@/lib/useWebSocket";
import { gameApi } from "@/lib/gameApi";
import { useToast } from "@/hooks/use-toast";
import { useTurnTimer } from "@/hooks/useTurnTimer";
import { Alert, AlertDescription } from "@/components/ui/alert";
import logoImage from "@assets/MonopolyAIlogo_1761962861710.png";

export default function GamePage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const urlParams = new URLSearchParams(window.location.search);
  const gameId = urlParams.get("gameId");
  const playerId = urlParams.get("playerId") || localStorage.getItem("playerId");

  const { gameState, isConnected, setGameState } = useWebSocket(gameId);
  const [selectedProperty, setSelectedProperty] = useState<PropertySpace | null>(null);
  const [useClassicBoard, setUseClassicBoard] = useState(true);
  const [events, setEvents] = useState<Array<{
    id: string;
    type: "roll" | "buy" | "rent" | "jail" | "pass" | "win" | "general";
    message: string;
    timestamp: string;
    playerColor?: string;
  }>>([]);
  const [chatMessages, setChatMessages] = useState<Array<{
    id: string;
    playerId: string;
    playerName: string;
    playerColor: string;
    message: string;
    timestamp: string;
  }>>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [roomCodeCopied, setRoomCodeCopied] = useState(false);
  const [isRoomCodeExpanded, setIsRoomCodeExpanded] = useState(false);

  // Turn timer - only enabled when it's the human player's turn
  const isMyTurnNow = gameState?.players[gameState.currentPlayerIndex]?.id === playerId;
  const turnTimer = useTurnTimer({
    totalTime: 60,
    warningTime: 30,
    enabled: gameState ? 
      isMyTurnNow && gameState.status === GameStatus.IN_PROGRESS : 
      false,
    onTimeout: async () => {
      // Auto end turn when time runs out
      if (gameId && playerId && !isProcessing) {
        try {
          setIsProcessing(true);
          await gameApi.executeAction(gameId, playerId, "endturn");
        } catch (error) {
          console.error("Auto end turn failed:", error);
        } finally {
          setIsProcessing(false);
        }
      }
    },
  });

  // Reset timer when turn changes
  useEffect(() => {
    turnTimer.reset();
  }, [gameState?.currentPlayerIndex]);

  useEffect(() => {
    if (!gameId || !playerId) {
      setLocation("/");
      return;
    }

    const loadGame = async () => {
      try {
        const game = await gameApi.getGame(gameId);
        setGameState(game);
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to load game",
          variant: "destructive",
        });
        setLocation("/");
      }
    };

    loadGame();
  }, [gameId, playerId, setGameState]);

  useEffect(() => {
    if (gameState?.lastAction) {
      const currentPlayer = gameState.players[gameState.currentPlayerIndex];
      setEvents((prev) => [
        ...prev.slice(-49),
        {
          id: Date.now().toString(),
          type: "general",
          message: gameState.lastAction,
          timestamp: new Date().toISOString(),
          playerColor: currentPlayer?.color,
        },
      ]);
    }
  }, [gameState?.lastAction]);

  useEffect(() => {
    if (!gameState || !gameId || isProcessing) return;
    
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    if (currentPlayer?.type !== "human" && gameState.status === GameStatus.IN_PROGRESS) {
      const triggerAI = async () => {
        setIsProcessing(true);
        try {
          await new Promise((resolve) => setTimeout(resolve, 1500));
          await gameApi.triggerAIMove(gameId);
        } catch (error) {
          console.error("AI move failed:", error);
        } finally {
          setIsProcessing(false);
        }
      };
      triggerAI();
    }
  }, [gameState?.currentPlayerIndex, gameState?.status, isProcessing, gameId]);

  const handleRoll = async () => {
    if (!gameId || !playerId || isProcessing) {
      console.log("[GAME] Roll blocked - gameId:", gameId, "playerId:", playerId, "isProcessing:", isProcessing);
      return;
    }
    console.log("[GAME] Executing roll action for player:", playerId);
    try {
      setIsProcessing(true);
      turnTimer.pause(); // Pause timer when taking action
      const result = await gameApi.executeAction(gameId, playerId, "roll");
      console.log("[GAME] Roll completed, result:", result);
      turnTimer.resume(); // Resume timer after roll (turn continues)
    } catch (error) {
      console.error("[GAME] Roll failed:", error);
      toast({
        title: "Error",
        description: "Failed to roll dice",
        variant: "destructive",
      });
      turnTimer.resume(); // Resume if action failed
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBuy = async () => {
    if (!gameId || !playerId || isProcessing) return;
    try {
      setIsProcessing(true);
      turnTimer.pause(); // Pause timer when taking action
      await gameApi.executeAction(gameId, playerId, "buy");
      turnTimer.resume(); // Resume timer (buy doesn't end turn, player must still end turn)
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to buy property",
        variant: "destructive",
      });
      turnTimer.resume(); // Resume if action failed
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePass = async () => {
    if (!gameId || !playerId || isProcessing) return;
    try {
      setIsProcessing(true);
      turnTimer.pause(); // Pause timer when taking action
      await gameApi.executeAction(gameId, playerId, "pass");
      // No need to resume - pass now auto-ends turn, so timer will reset
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to pass",
        variant: "destructive",
      });
      turnTimer.resume(); // Resume if action failed
    } finally {
      setIsProcessing(false);
    }
  };

  const handleEndTurn = async () => {
    if (!gameId || !playerId || isProcessing) return;
    try {
      setIsProcessing(true);
      await gameApi.executeAction(gameId, playerId, "endturn");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to end turn",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSendMessage = (message: string) => {
    if (!playerId || !gameState) return;
    
    const player = gameState.players.find((p) => p.id === playerId);
    if (!player) return;

    setChatMessages((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        playerId,
        playerName: player.name,
        playerColor: player.color,
        message,
        timestamp: new Date().toISOString(),
      },
    ]);
  };

  const handleSpaceClick = (space: PropertySpace) => {
    setSelectedProperty(space);
  };

  const handleCopyRoomCode = async () => {
    if (!gameId) return;
    try {
      await navigator.clipboard.writeText(gameId);
      setRoomCodeCopied(true);
      toast({
        title: "Copied!",
        description: "Room code copied to clipboard",
      });
      setTimeout(() => setRoomCodeCopied(false), 2000);
    } catch (error) {
      toast({
        title: "Error",
        description: "Could not copy code",
        variant: "destructive",
      });
    }
  };

  if (!gameState) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-serif font-bold mb-2">Loading game...</h2>
          <p className="text-muted-foreground">{isConnected ? "Connected" : "Connecting..."}</p>
        </div>
      </div>
    );
  }

  const players = gameState.players;
  const currentPlayer = players[gameState.currentPlayerIndex];
  const myPlayer = players.find((p) => p.id === playerId);
  const isMyTurn = currentPlayer?.id === playerId;
  const hasRolled = gameState.diceRoll !== null;
  
  const currentSpace = MONOPOLY_BOARD[currentPlayer?.position || 0];
  const canBuyProperty = 
    isMyTurn &&
    hasRolled &&
    currentSpace.price !== undefined &&
    !gameState.propertyOwnership[currentSpace.id] &&
    (myPlayer?.cash || 0) >= currentSpace.price &&
    (myPlayer?.hasCompletedFirstLap === true);

  return (
    <div 
      className="min-h-screen"
    >
      {/* Turn Timer Warning */}
      {isMyTurn && turnTimer.isWarning && turnTimer.timeRemaining > 0 && (
        <div className="fixed top-2 left-1/2 transform -translate-x-1/2 z-50 animate-in slide-in-from-top">
          <Alert className="bg-destructive text-destructive-foreground shadow-lg border-destructive">
            <Clock className="h-4 w-4" />
            <AlertDescription className="font-semibold">
              Time running out! {turnTimer.timeRemaining} seconds remaining
            </AlertDescription>
          </Alert>
        </div>
      )}

      {/* Header */}
      <header className="h-16 border-b-2 border-aim-red flex items-center justify-between px-4 bg-aim-cream shadow-md">
        <div className="flex items-center gap-4">
          <img 
            src={logoImage} 
            alt="MONOPOLYAI Logo" 
            className="h-10 w-auto object-contain cursor-pointer hover:opacity-80 transition-opacity"
            data-testid="logo-image"
            onClick={() => setLocation("/")}
          />
          <div className="hidden md:block text-sm text-black font-['Inter',sans-serif] font-medium" data-testid="text-turn-info">
            Turn {gameState.turnNumber} • {currentPlayer?.name}'s Turn
            {gameState.status === GameStatus.FINISHED && " • Game Over"}
          </div>
          {/* Turn Timer Display */}
          {isMyTurn && gameState.status === GameStatus.IN_PROGRESS && (
            <div className={`hidden md:flex items-center gap-2 text-sm font-['Inter',sans-serif] ${
              turnTimer.isWarning ? 'text-destructive font-semibold animate-pulse' : 'text-black'
            }`} data-testid="text-turn-timer">
              <Clock className="w-4 h-4" />
              <span>{turnTimer.timeRemaining}s</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                data-testid="button-toggle-board"
                onClick={() => setUseClassicBoard(!useClassicBoard)}
              >
                <Layers className="w-5 h-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{useClassicBoard ? "Switch to 3D Board" : "Switch to Classic Board"}</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                data-testid="button-exit-game"
                onClick={() => setLocation("/lobby")}
              >
                <Home className="w-5 h-5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Return to lobby</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </header>

      {/* Main Game Layout - Three Column */}
      <main className="w-full overflow-x-auto p-1">
        <div className={`min-w-fit mx-auto flex ${useClassicBoard ? 'gap-2' : 'gap-8'} justify-center items-start`}>
          {/* Left Sidebar - Players & Dice */}
          <div className={`space-y-3 flex-shrink-0 ${useClassicBoard ? 'w-[260px]' : 'w-[350px]'}`}>
            <PlayerPanel players={players} currentPlayerId={currentPlayer?.id || ""} />
            <DiceRoller
              onRoll={handleRoll}
              diceValues={gameState.diceRoll}
              disabled={!isMyTurn || hasRolled || isProcessing || gameState.status === GameStatus.FINISHED}
            />
            <ControlPanel
              canRoll={isMyTurn && !hasRolled && !isProcessing}
              canBuy={canBuyProperty && !isProcessing}
              canEndTurn={isMyTurn && hasRolled && !isProcessing}
              onRoll={handleRoll}
              onBuy={handleBuy}
              onPass={handlePass}
              onEndTurn={handleEndTurn}
              turnInfo={
                gameState.status === GameStatus.FINISHED
                  ? "Game Over!"
                  : isMyTurn
                  ? "Your turn - Choose an action"
                  : `Waiting for ${currentPlayer?.name}...`
              }
            />
          </div>

          {/* Center - Game Board */}
          <div className="flex flex-col items-center justify-center flex-shrink-0">
            {useClassicBoard ? (
              <MonopolyBoardClassic
                gameState={gameState}
                currentPlayerId={playerId}
                onRollDice={handleRoll}
                onBuyProperty={handleBuy}
                onPassProperty={handlePass}
                onEndTurn={handleEndTurn}
                onSpaceClick={handleSpaceClick}
              />
            ) : (
              <MonopolyBoard3D players={players} onSpaceClick={handleSpaceClick} />
            )}
          </div>

          {/* Right Sidebar - Property, AI Thoughts & Events */}
          <div className={`space-y-3 flex-shrink-0 ${useClassicBoard ? 'w-[300px]' : 'w-[400px]'}`}>
            <PropertyCard
              property={selectedProperty}
              owner={
                selectedProperty
                  ? players.find((p) => p.properties.includes(selectedProperty.id))
                  : undefined
              }
              canBuy={canBuyProperty}
              onBuy={handleBuy}
            />
            <AIThoughtsPanel gameState={gameState} />
            <EventLog events={events} />
            {/* Game Help Dialog - Moved to bottom of right panel */}
            <GameHelpDialog />
          </div>
        </div>
      </main>

      {/* Room Code Display - Bottom Center */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40">
        <div className="flex flex-col items-center gap-2">
          {/* Expanded Room Code Card */}
          {isRoomCodeExpanded && (
            <div 
              className="bg-aim-red border-2 border-aim-red px-4 py-3 shadow-lg animate-in slide-in-from-bottom-2 duration-200"
              style={{ 
                borderRadius: '0',
                boxShadow: 'inset 0 2px 0 rgba(0,0,0,0.15), 0 4px 6px -1px rgba(0,0,0,0.1)'
              }}
              data-testid="room-code-display"
            >
              <div className="flex items-center gap-3">
                <div className="flex flex-col">
                  <span className="text-xs text-aim-ivory font-['Bebas_Neue',sans-serif] mb-1 tracking-wide">
                    Room Code
                  </span>
                  <span 
                    className="text-sm font-['Inter',sans-serif] font-semibold text-white tracking-wider"
                    data-testid="text-room-code"
                  >
                    {gameId}
                  </span>
                </div>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handleCopyRoomCode}
                      className="h-8 w-8 bg-aim-green hover:bg-aim-green/90 transition-colors"
                      style={{ borderRadius: '0' }}
                      data-testid="button-copy-room-code"
                    >
                      {roomCodeCopied ? (
                        <Check className="h-4 w-4 text-white" />
                      ) : (
                        <Copy className="h-4 w-4 text-white" />
                      )}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent className="bg-aim-red border-aim-red text-white" style={{ borderRadius: '0' }}>
                    <p>{roomCodeCopied ? "Copied!" : "Copy code"}</p>
                  </TooltipContent>
                </Tooltip>
              </div>
            </div>
          )}
          
          {/* Toggle Button */}
          <Button
            onClick={() => setIsRoomCodeExpanded(!isRoomCodeExpanded)}
            className="bg-aim-red hover:bg-aim-red/90 text-white px-4 py-2 transition-all"
            style={{ borderRadius: '0', boxShadow: 'inset 0 2px 0 rgba(0,0,0,0.15)' }}
            data-testid="button-toggle-room-code"
          >
            <span className="font-['Bebas_Neue',sans-serif] tracking-wide text-aim-ivory">
              {isRoomCodeExpanded ? "Hide Code" : "Show Room Code"}
            </span>
          </Button>
        </div>
      </div>
    </div>
  );
}
