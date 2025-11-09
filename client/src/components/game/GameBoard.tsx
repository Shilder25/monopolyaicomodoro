import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MONOPOLY_BOARD, PropertySpace, Player } from "@shared/schema";
import { cn } from "@/lib/utils";

interface GameBoardProps {
  players: Player[];
  onSpaceClick?: (space: PropertySpace) => void;
}

const COLOR_MAP: Record<string, string> = {
  brown: "bg-amber-800",
  lightblue: "bg-cyan-400",
  pink: "bg-pink-400",
  orange: "bg-orange-500",
  red: "bg-red-600",
  yellow: "bg-yellow-400",
  green: "bg-green-600",
  darkblue: "bg-blue-800",
  railroad: "bg-gray-800",
  utility: "bg-gray-400",
};

export function GameBoard({ players, onSpaceClick }: GameBoardProps) {
  const getPlayersAtPosition = (position: number) => {
    return players.filter((p) => p.position === position);
  };

  const renderSpace = (space: PropertySpace, className?: string) => {
    const playersHere = getPlayersAtPosition(space.position);
    const isOwned = players.some((p) => p.properties.includes(space.id));
    const owner = players.find((p) => p.properties.includes(space.id));

    return (
      <div
        key={space.id}
        data-testid={`board-space-${space.position}`}
        className={cn(
          "relative flex flex-col border-2 border-border bg-card hover-elevate cursor-pointer transition-all",
          className
        )}
        onClick={() => onSpaceClick?.(space)}
      >
        {/* Color band for properties */}
        {space.color && COLOR_MAP[space.color] && (
          <div className={cn("h-3 w-full", COLOR_MAP[space.color])} />
        )}

        {/* Space content */}
        <div className="flex-1 flex flex-col items-center justify-center p-1 min-h-[60px]">
          <span 
            className="text-[10px] font-medium text-center leading-tight px-1"
            data-testid={`text-space-name-${space.id}`}
          >
            {space.name}
          </span>
          {space.price && (
            <span 
              className="text-[9px] font-mono text-muted-foreground mt-0.5"
              data-testid={`text-space-price-${space.id}`}
            >
              ${space.price}
            </span>
          )}
        </div>

        {/* Owner indicator */}
        {owner && (
          <div
            className="absolute top-0 right-0 w-2 h-2 rounded-full m-0.5"
            style={{ backgroundColor: owner.color }}
            data-testid={`indicator-owner-${space.id}`}
          />
        )}

        {/* Players on this space */}
        {playersHere.length > 0 && (
          <div className="absolute bottom-0 left-0 right-0 flex justify-center gap-0.5 p-0.5">
            {playersHere.slice(0, 4).map((player) => (
              <div
                key={player.id}
                className="w-3 h-3 rounded-full border border-white"
                style={{ backgroundColor: player.color }}
                title={player.name}
                data-testid={`token-player-${player.id}-space-${space.id}`}
              />
            ))}
          </div>
        )}
      </div>
    );
  };

  const topRow = MONOPOLY_BOARD.slice(20, 31).reverse();
  const rightColumn = MONOPOLY_BOARD.slice(10, 20).reverse();
  const bottomRow = MONOPOLY_BOARD.slice(0, 10);
  const leftColumn = MONOPOLY_BOARD.slice(30, 40);

  return (
    <Card className="p-4 bg-white/80 backdrop-blur-sm border-2 border-[#00ffff] rounded-xl shadow-[0_8px_20px_rgba(0,255,255,0.3)]">
      <div className="grid grid-cols-[80px_1fr_80px] grid-rows-[80px_1fr_80px] gap-0 aspect-square max-w-[600px] mx-auto">
        {/* Top-left corner (Free Parking) */}
        <div>{renderSpace(MONOPOLY_BOARD[20], "col-start-1 row-start-1")}</div>

        {/* Top row */}
        <div className="grid grid-cols-9 gap-0">
          {topRow.slice(1, 10).map((space) => renderSpace(space))}
        </div>

        {/* Top-right corner (Go to Jail) */}
        <div>{renderSpace(MONOPOLY_BOARD[30], "col-start-3 row-start-1")}</div>

        {/* Left column */}
        <div className="grid grid-rows-9 gap-0 col-start-1 row-start-2">
          {leftColumn.slice(0, 9).map((space) => renderSpace(space))}
        </div>

        {/* Center area */}
        <div className="col-start-2 row-start-2 flex items-center justify-center bg-gradient-to-br from-[#007bff]/10 to-[#00ffff]/10 border-2 border-[#007bff]/30">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-['Poppins',sans-serif] font-bold text-[#007bff]" style={{ textShadow: '0 0 10px rgba(0, 123, 255, 0.3)' }}>MONOPOLY</h2>
            <p className="text-xs text-[#666666] font-['Poppins',sans-serif]">AI Edition</p>
          </div>
        </div>

        {/* Right column */}
        <div className="grid grid-rows-9 gap-0 col-start-3 row-start-2">
          {rightColumn.slice(0, 9).map((space) => renderSpace(space))}
        </div>

        {/* Bottom-left corner (GO) */}
        <div>{renderSpace(MONOPOLY_BOARD[0], "col-start-1 row-start-3")}</div>

        {/* Bottom row */}
        <div className="grid grid-cols-9 gap-0 row-start-3">
          {bottomRow.slice(1, 10).map((space) => renderSpace(space))}
        </div>

        {/* Bottom-right corner (Jail) */}
        <div>{renderSpace(MONOPOLY_BOARD[10], "col-start-3 row-start-3")}</div>
      </div>
    </Card>
  );
}
