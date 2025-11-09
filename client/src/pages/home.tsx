import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { gameApi } from "@/lib/gameApi";
import logoImage from "@assets/MonopolyAIlogo_1761962861710.png";
import multiplayerIcon from "@assets/Multiplayer_1761976343281.png";
import aiPoweredIcon from "@assets/AI Powered_1761976345741.png";
import classicRulesIcon from "@assets/Classic Rules_1761976348032.png";

export default function HomePage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [playerName, setPlayerName] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateGame = async () => {
    if (!playerName.trim()) return;

    try {
      setIsCreating(true);
      const { gameId, playerId } = await gameApi.createGame(playerName);
      
      localStorage.setItem("playerId", playerId);
      localStorage.setItem("playerName", playerName);
      
      setLocation(`/lobby?gameId=${gameId}&playerId=${playerId}`);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to create game. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleJoinGame = () => {
    if (playerName.trim()) {
      setLocation(`/join?name=${encodeURIComponent(playerName)}`);
    }
  };

  return (
    <div 
      className="min-h-screen flex flex-col items-center justify-center p-4"
    >
      <div className="w-full max-w-4xl space-y-8">
        {/* Hero Section */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center mb-4">
            <img 
              src={logoImage} 
              alt="MONOPOLYAI Logo" 
              className="w-full max-w-2xl h-auto object-contain"
              data-testid="logo-image"
            />
          </div>
          <p className="text-xl text-[#333333] max-w-2xl mx-auto font-['Poppins',sans-serif]" data-testid="text-app-description">
            Experience classic Monopoly with AI players from OpenAI, Claude, Gemini, and Grok
            competing in real-time multiplayer matches
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card 
            className="bg-aim-red shadow-lg hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(227,52,58,0.4)] transition-all duration-300" 
            data-testid="card-feature-multiplayer"
            style={{ boxShadow: 'inset 0 2px 0 rgba(0,0,0,0.15)', borderRadius: '0' }}
          >
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center space-y-2">
                <img src={multiplayerIcon} alt="Multiplayer" className="w-32 h-32 object-contain mb-2" />
                <h3 className="font-bebas font-semibold text-lg text-aim-ivory tracking-wide" data-testid="text-feature-multiplayer-title">Multiplayer</h3>
                <p className="text-sm text-white" data-testid="text-feature-multiplayer-desc">
                  Play with friends or AI opponents in real-time
                </p>
              </div>
            </CardContent>
          </Card>

          <Card 
            className="bg-aim-red shadow-lg hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(227,52,58,0.4)] transition-all duration-300" 
            data-testid="card-feature-ai"
            style={{ boxShadow: 'inset 0 2px 0 rgba(0,0,0,0.15)', borderRadius: '0' }}
          >
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center space-y-2">
                <img src={aiPoweredIcon} alt="AI Powered" className="w-32 h-32 object-contain mb-2" />
                <h3 className="font-bebas font-semibold text-lg text-aim-ivory tracking-wide" data-testid="text-feature-ai-title">AI Powered</h3>
                <p className="text-sm text-white" data-testid="text-feature-ai-desc">
                  Compete against advanced AI players with unique strategies
                </p>
              </div>
            </CardContent>
          </Card>

          <Card 
            className="bg-aim-red shadow-lg hover:-translate-y-1 hover:shadow-[0_8px_20px_rgba(227,52,58,0.4)] transition-all duration-300" 
            data-testid="card-feature-classic"
            style={{ boxShadow: 'inset 0 2px 0 rgba(0,0,0,0.15)', borderRadius: '0' }}
          >
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center space-y-2">
                <img src={classicRulesIcon} alt="Classic Rules" className="w-32 h-32 object-contain mb-2" />
                <h3 className="font-bebas font-semibold text-lg text-aim-ivory tracking-wide" data-testid="text-feature-classic-title">Classic Rules</h3>
                <p className="text-sm text-white" data-testid="text-feature-classic-desc">
                  Authentic Monopoly gameplay with all 40 properties
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Action Card */}
        <Card className="max-w-md mx-auto bg-aim-green shadow-xl" style={{ borderRadius: '0', boxShadow: 'inset 0 2px 0 rgba(0,0,0,0.15)' }}>
          <CardHeader>
            <CardTitle className="font-bebas text-2xl text-aim-ivory tracking-wide">Get Started</CardTitle>
            <CardDescription className="text-white">Enter your name to create or join a game</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="player-name" className="text-white">Player Name</Label>
              <Input
                id="player-name"
                data-testid="input-player-name"
                placeholder="Enter your name"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCreateGame()}
                className="bg-white/95 border-2 border-white/30 px-4 py-2 text-aim-ink focus:border-white focus:shadow-[0_0_8px_rgba(255,255,255,0.5)] focus:ring-0 transition-all"
                style={{ borderRadius: '0' }}
              />
            </div>

            <div className="flex flex-col gap-3">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    data-testid="button-create-game"
                    size="lg"
                    className="w-full bg-white text-aim-green hover:bg-aim-ivory font-bold border-none px-6 py-3 transition-all"
                    onClick={handleCreateGame}
                    disabled={!playerName.trim() || isCreating}
                    style={{ borderRadius: '0' }}
                  >
                    {isCreating ? "Creating..." : "Create New Game"}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Start a new Monopoly game and invite others to join</p>
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    data-testid="button-join-game"
                    size="lg"
                    className="w-full bg-transparent text-white border-2 border-white hover:bg-white/20 hover:text-white px-6 py-3 transition-all"
                    onClick={handleJoinGame}
                    disabled={!playerName.trim()}
                    style={{ borderRadius: '0' }}
                  >
                    Join Existing Game
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Enter a game code to join a friend's game</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="text-center text-sm text-[#666666] font-['Poppins',sans-serif]">
          Built for GitHub and Vercel deployment • Real-time multiplayer with WebSockets
        </p>
      </div>
    </div>
  );
}
