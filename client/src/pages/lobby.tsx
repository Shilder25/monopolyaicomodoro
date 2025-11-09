import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Copy, Users, Play, Bot } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { gameApi } from "@/lib/gameApi";
import { GameState, Player, PlayerTokenType } from "@shared/schema";
import { useWebSocket } from "@/lib/useWebSocket";
import { TokenSelector } from "@/components/game/TokenSelector";
import { getPlayerTokenIcon, getPlayerTokenColor } from "@/lib/tokenUtils";
import openaiLogo from "@assets/gpt1_1761949820231.png";
import geminiLogo from "@assets/Gemini1_1761950117655.png";
import claudeLogo from "@assets/Claude1_1761950254065.png";
import grokLogo from "@assets/Grok1_1761950348904.png";
import gameLobbyLogo from "@assets/MonopolyAIlogo_1761962861710.png";

export default function LobbyPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const urlParams = new URLSearchParams(window.location.search);
  const gameId = urlParams.get("gameId");
  const playerId = urlParams.get("playerId");

  const { gameState, setGameState } = useWebSocket(gameId);
  const [isStarting, setIsStarting] = useState(false);
  const [isAddingAI, setIsAddingAI] = useState(false);
  const [selectedToken, setSelectedToken] = useState<PlayerTokenType | null>(null);
  const [isUpdatingToken, setIsUpdatingToken] = useState(false);

  useEffect(() => {
    if (!gameId) {
      setLocation("/");
      return;
    }

    const loadGame = async () => {
      try {
        const game = await gameApi.getGame(gameId);
        setGameState(game);
        
        // Set the current player's token as selected
        const currentPlayer = game.players.find(p => p.id === playerId);
        if (currentPlayer) {
          setSelectedToken(currentPlayer.token);
        }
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
  }, [gameId, playerId]);

  const copyGameId = () => {
    if (gameId) {
      navigator.clipboard.writeText(gameId);
      toast({
        title: "Copied!",
        description: "Game code copied to clipboard",
      });
    }
  };

  const addAIPlayer = async (aiType: Player["type"]) => {
    if (!gameId || isAddingAI) return;

    try {
      setIsAddingAI(true);
      const aiNames: Record<string, string> = {
        ai_openai: "OpenAI GPT",
        ai_claude: "Claude AI",
        ai_gemini: "Google Gemini",
        ai_grok: "Grok AI",
      };

      const aiName = aiNames[aiType] || "AI Player";
      await gameApi.joinGame(gameId, aiName, aiType);
      
      toast({
        title: "AI Player Added",
        description: `${aiName} joined the game`,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to add AI player";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsAddingAI(false);
    }
  };

  const startGame = async () => {
    if (!gameId || isStarting) return;

    try {
      setIsStarting(true);
      await gameApi.startGame(gameId);
      setLocation(`/game?gameId=${gameId}&playerId=${playerId}`);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to start game",
        variant: "destructive",
      });
      setIsStarting(false);
    }
  };

  const handleTokenSelect = async (token: PlayerTokenType) => {
    if (!gameId || !playerId || isUpdatingToken) return;
    
    try {
      setIsUpdatingToken(true);
      setSelectedToken(token);
      await gameApi.setPlayerToken(gameId, playerId, token);
      
      toast({
        title: "Token Selected",
        description: `You'll play as the ${token}!`,
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to set token";
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
      setSelectedToken(null);
    } finally {
      setIsUpdatingToken(false);
    }
  };

  const players = gameState?.players || [];
  const canStart = players.length >= 2;

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-4"
    >
      <div className="w-full max-w-4xl space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex justify-center mb-4" data-testid="text-lobby-title">
            <img 
              src={gameLobbyLogo} 
              alt="MONOPOLYAI Logo" 
              className="w-full max-w-md h-auto cursor-pointer hover:opacity-80 transition-opacity" 
              onClick={() => setLocation("/")}
              data-testid="logo-image"
            />
          </div>
          <div className="flex items-center justify-center gap-2">
            <Badge variant="secondary" className="text-lg px-4 py-1 font-mono bg-[#007bff]/20 text-[#007bff] border border-[#007bff]" data-testid="text-game-code">
              {gameId || "Loading..."}
            </Badge>
            <Button
              data-testid="button-copy-game-id"
              size="icon"
              variant="ghost"
              onClick={copyGameId}
              disabled={!gameId}
              className="hover:bg-[#007bff]/10"
            >
              <Copy className="w-4 h-4 text-[#007bff]" />
            </Button>
          </div>
        </div>

        {/* Token Selection */}
        <Card className="bg-aim-red shadow-lg" style={{ borderRadius: '0', boxShadow: 'inset 0 2px 0 rgba(0,0,0,0.15)' }}>
          <CardHeader>
            <CardTitle className="font-bebas text-aim-ivory tracking-wide">Select Your Game Piece</CardTitle>
            <CardDescription className="text-white">Choose the token you'll use to play around the board</CardDescription>
          </CardHeader>
          <CardContent>
            <TokenSelector
              selectedToken={selectedToken}
              onSelect={handleTokenSelect}
              disabled={isUpdatingToken}
            />
          </CardContent>
        </Card>

        {/* Players Grid */}
        <Card className="bg-aim-red shadow-lg" style={{ borderRadius: '0', boxShadow: 'inset 0 2px 0 rgba(0,0,0,0.15)' }}>
          <CardHeader>
            <CardTitle className="font-bebas flex items-center gap-2 text-aim-ivory tracking-wide">
              <Users className="w-5 h-5 text-white" />
              Players ({players.length}/4)
            </CardTitle>
            <CardDescription className="text-white">Waiting for players to join...</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[0, 1, 2, 3].map((index) => {
                const player = players[index];
                return (
                  <Card
                    key={index}
                    data-testid={`player-slot-${index}`}
                    className="bg-white/90 border border-gray-200 hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
                    style={{ borderRadius: '0' }}
                  >
                    <CardContent className="p-4 flex flex-col items-center space-y-2">
                      {player ? (
                        <>
                          <Avatar className="w-16 h-16 border-2" style={{ borderColor: player.color }} data-testid={`avatar-player-${index}`}>
                            <AvatarFallback style={{ backgroundColor: player.color }}>
                              {player.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <p className="font-bebas font-medium text-sm text-center text-aim-ink tracking-wide" data-testid={`text-player-name-${index}`}>
                            {player.name}
                          </p>
                          {player.type !== "human" && (
                            <Badge variant="secondary" className="text-xs">
                              <Bot className="w-3 h-3 mr-1" />
                              AI
                            </Badge>
                          )}
                        </>
                      ) : (
                        <>
                          <Skeleton className="w-16 h-16 rounded-full" />
                          <Skeleton className="h-4 w-20" />
                        </>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* AI Players */}
        <Card className="bg-aim-red shadow-lg" style={{ borderRadius: '0', boxShadow: 'inset 0 2px 0 rgba(0,0,0,0.15)' }}>
          <CardHeader>
            <CardTitle className="font-bebas flex items-center gap-2 text-aim-ivory tracking-wide">
              <Bot className="w-5 h-5 text-white" />
              AI Players
            </CardTitle>
            <CardDescription className="text-white">Add AI opponents to fill empty slots</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    className="h-auto p-3 justify-start bg-aim-green border-2 border-black text-white hover:bg-aim-green/90"
                    onClick={() => addAIPlayer("ai_openai")}
                    disabled={players.length >= 4 || isAddingAI}
                    data-testid="button-add-openai"
                    style={{ borderRadius: '0' }}
                  >
                    <img src={openaiLogo} alt="OpenAI" className="w-4 h-4 mr-2" />
                    Add OpenAI GPT
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Add OpenAI GPT-4 as an AI opponent</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    className="h-auto p-3 justify-start bg-aim-green border-2 border-black text-white hover:bg-aim-green/90"
                    onClick={() => addAIPlayer("ai_claude")}
                    disabled={players.length >= 4 || isAddingAI}
                    data-testid="button-add-claude"
                    style={{ borderRadius: '0' }}
                  >
                    <img src={claudeLogo} alt="Claude" className="w-4 h-4 mr-2" />
                    Add Claude AI
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Add Anthropic Claude as an AI opponent</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    className="h-auto p-3 justify-start bg-aim-green border-2 border-black text-white hover:bg-aim-green/90"
                    onClick={() => addAIPlayer("ai_gemini")}
                    disabled={players.length >= 4 || isAddingAI}
                    data-testid="button-add-gemini"
                    style={{ borderRadius: '0' }}
                  >
                    <img src={geminiLogo} alt="Gemini" className="w-4 h-4 mr-2" />
                    Add Gemini
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Add Google Gemini as an AI opponent</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    className="h-auto p-3 justify-start bg-aim-green border-2 border-black text-white hover:bg-aim-green/90"
                    onClick={() => addAIPlayer("ai_grok")}
                    disabled={players.length >= 4 || isAddingAI}
                    data-testid="button-add-grok"
                    style={{ borderRadius: '0' }}
                  >
                    <img src={grokLogo} alt="Grok" className="w-4 h-4 mr-2" />
                    Add Grok AI
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Add xAI Grok as an AI opponent</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </CardContent>
        </Card>

        {/* Start Button */}
        <div className="flex justify-center">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                data-testid="button-start-game"
                size="lg"
                className="w-full max-w-md bg-aim-green hover:bg-aim-green/90 text-white font-bebas tracking-wide"
                onClick={startGame}
                disabled={!canStart || isStarting}
                style={{ borderRadius: '0' }}
              >
                <Play className="w-4 h-4 mr-2" />
                {isStarting ? "Starting..." : "Start Game"}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Begin the game once you have at least 2 players</p>
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Back Button */}
        <div className="text-center">
          <Button
            data-testid="button-back-home"
            variant="ghost"
            onClick={() => setLocation("/")}
            className="text-aim-ink hover:bg-aim-ink/10 font-bebas tracking-wide"
          >
            Back to Home
          </Button>
        </div>
      </div>
    </div>
  );
}
