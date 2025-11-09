import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { gameApi } from "@/lib/gameApi";
import { useToast } from "@/hooks/use-toast";

export default function JoinPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [gameCode, setGameCode] = useState("");
  const [isJoining, setIsJoining] = useState(false);
  const [error, setError] = useState("");

  // Get player name from URL params (passed from home page)
  const urlParams = new URLSearchParams(window.location.search);
  const playerName = urlParams.get("name") || "";

  const handleJoin = async () => {
    if (!gameCode.trim() || !playerName.trim()) return;

    setError("");
    setIsJoining(true);

    try {
      // First, validate the game exists
      await gameApi.getGame(gameCode.trim());
      
      // Join the game
      const { playerId } = await gameApi.joinGame(gameCode.trim(), playerName, "human");
      
      // Store player info in localStorage
      localStorage.setItem("playerId", playerId);
      localStorage.setItem("playerName", playerName);
      localStorage.setItem("gameId", gameCode.trim());
      
      toast({
        title: "Success!",
        description: "Joined game successfully",
      });
      
      // Navigate to lobby with gameId and playerId
      setLocation(`/lobby?gameId=${gameCode.trim()}&playerId=${playerId}`);
    } catch (err: any) {
      const errorMsg = err.message || "Game not found or unable to join";
      setError(errorMsg);
      toast({
        title: "Error",
        description: errorMsg,
        variant: "destructive",
      });
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/20 via-background to-accent/20 p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-4xl font-serif font-bold mb-2" data-testid="text-join-title">Join Game</h1>
          <p className="text-muted-foreground" data-testid="text-join-description">
            Enter the game code to join {playerName ? `as ${playerName}` : "an existing game"}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="font-serif">Game Code</CardTitle>
            <CardDescription>Ask the host for the game code</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="game-code">Enter Code</Label>
              <Input
                id="game-code"
                data-testid="input-game-code"
                placeholder="e.g., abc-123-def"
                value={gameCode}
                onChange={(e) => setGameCode(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleJoin()}
                className="font-mono text-lg"
              />
            </div>

            <Button
              data-testid="button-join-lobby"
              size="lg"
              className="w-full"
              onClick={handleJoin}
              disabled={!gameCode.trim() || !playerName.trim() || isJoining}
            >
              {isJoining ? "Joining..." : "Join Game"}
            </Button>
          </CardContent>
        </Card>

        <div className="text-center">
          <Button
            data-testid="button-back-home"
            variant="ghost"
            onClick={() => setLocation("/")}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </div>
      </div>
    </div>
  );
}
