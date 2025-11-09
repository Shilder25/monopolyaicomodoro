import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Player } from "@shared/schema";
import { Bot, Crown, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { getPlayerDisplayImage } from "@/lib/tokenUtils";

interface PlayerPanelProps {
  players: Player[];
  currentPlayerId: string;
}

export function PlayerPanel({ players, currentPlayerId }: PlayerPanelProps) {
  return (
    <Card className="bg-aim-red shadow-lg" style={{ borderRadius: '0', boxShadow: 'inset 0 2px 0 rgba(0,0,0,0.15)' }}>
      <CardHeader className="pb-3">
        <CardTitle className="font-bebas text-lg text-aim-ivory tracking-wide flex items-center gap-2">
          <Bot className="w-5 h-5 text-white" />
          Players
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {players.map((player, index) => {
          const isCurrentPlayer = player.id === currentPlayerId;
          const isAI = player.type !== "human";

          return (
            <Card
              key={player.id}
              data-testid={`player-card-${player.id}`}
              className={cn(
                "transition-all bg-white/90",
                isCurrentPlayer && "border-4 border-aim-gold animate-pulse"
              )}
              style={{ borderRadius: '0' }}
            >
              <CardContent className="p-3">
                <div className="flex items-center gap-3">
                  {/* Token & Avatar */}
                  <div className="relative">
                    {(() => {
                      const displayInfo = getPlayerDisplayImage(player);
                      return (
                        <div 
                          className={cn(
                            "w-10 h-10 shadow-md border-2 flex items-center justify-center",
                            displayInfo.isAI ? "rounded-full bg-white" : "rounded-lg bg-white/10"
                          )}
                          style={{ 
                            borderColor: isCurrentPlayer ? '#FFD700' : '#e5e7eb'
                          }}
                        >
                          <img 
                            src={displayInfo.image} 
                            alt={player.name} 
                            className={cn(
                              "object-contain",
                              displayInfo.isAI ? "w-7 h-7" : "w-9 h-9"
                            )}
                          />
                        </div>
                      );
                    })()}
                    {isCurrentPlayer && (
                      <Crown className="absolute -top-1 -right-1 w-4 h-4 text-yellow-500 fill-yellow-500 drop-shadow-lg" />
                    )}
                  </div>

                  {/* Player Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p
                        className="font-serif font-medium text-sm truncate"
                        data-testid={`text-player-name-${player.id}`}
                      >
                        {player.name}
                      </p>
                      {isAI && (
                        <Badge variant="secondary" className="text-[10px] px-1 py-0">
                          <Bot className="w-3 h-3 mr-1" />
                          AI
                        </Badge>
                      )}
                    </div>

                    <div className="flex items-center gap-2 mt-1">
                      <p
                        className="font-mono font-bold text-lg text-green-600"
                        data-testid={`text-player-cash-${player.id}`}
                      >
                        ${player.cash}
                      </p>
                      {player.inJail && (
                        <Badge variant="destructive" className="text-[10px] px-1 py-0">
                          <Lock className="w-3 h-3 mr-1" />
                          Jail
                        </Badge>
                      )}
                      {player.isBankrupt && (
                        <Badge variant="destructive" className="text-[10px] px-1 py-0">
                          Bankrupt
                        </Badge>
                      )}
                    </div>

                    <p className="text-xs text-muted-foreground mt-1">
                      {player.properties.length} properties
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </CardContent>
    </Card>
  );
}
