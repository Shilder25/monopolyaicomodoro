import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Player } from "@shared/schema";
import { MONOPOLY_BOARD, PropertySpace, PropertyColor } from "@shared/schema";
import { 
  Car,
  Train, 
  Zap,
  DollarSign, 
  Home,
  HelpCircle,
  TrendingUp,
  Users,
  Banknote,
  Lock
} from "lucide-react";
import { getPlayerDisplayImage } from "@/lib/tokenUtils";

interface MonopolyBoard3DProps {
  players: Player[];
  onSpaceClick?: (space: PropertySpace) => void;
}

// Vibrant color mappings for property groups
const VIBRANT_COLOR_MAP: Record<string, string> = {
  [PropertyColor.BROWN]: "bg-gradient-to-b from-amber-700 to-amber-900",
  [PropertyColor.LIGHT_BLUE]: "bg-gradient-to-b from-sky-400 to-sky-500",
  [PropertyColor.PINK]: "bg-gradient-to-b from-pink-400 to-pink-500",
  [PropertyColor.ORANGE]: "bg-gradient-to-b from-orange-500 to-orange-600",
  [PropertyColor.RED]: "bg-gradient-to-b from-red-500 to-red-600",
  [PropertyColor.YELLOW]: "bg-gradient-to-b from-yellow-400 to-yellow-500",
  [PropertyColor.GREEN]: "bg-gradient-to-b from-green-500 to-green-600",
  [PropertyColor.DARK_BLUE]: "bg-gradient-to-b from-blue-700 to-blue-900",
  [PropertyColor.RAILROAD]: "bg-gradient-to-b from-gray-600 to-gray-800",
  [PropertyColor.UTILITY]: "bg-gradient-to-b from-slate-600 to-slate-800",
};

// Icons for special spaces
const getSpaceIcon = (space: PropertySpace) => {
  switch (space.type) {
    case "go":
      return <TrendingUp className="w-6 h-6 text-green-600" />;
    case "jail":
      return <Lock className="w-6 h-6 text-orange-600" />;
    case "parking":
      return <Car className="w-6 h-6 text-blue-600" />;
    case "gotojail":
      return <Lock className="w-6 h-6 text-red-600" />;
    case "railroad":
      return <Train className="w-5 h-5 text-gray-700" />;
    case "utility":
      return <Zap className="w-5 h-5 text-yellow-600" />;
    case "tax":
      return <Banknote className="w-5 h-5 text-red-500" />;
    case "chance":
      return <HelpCircle className="w-5 h-5 text-red-500" />;
    case "community":
      return <Users className="w-5 h-5 text-blue-500" />;
    default:
      return null;
  }
};

export function MonopolyBoard3D({ players, onSpaceClick }: MonopolyBoard3DProps) {
  const getPlayersAtPosition = (position: number) => {
    return players.filter((p) => p.position === position);
  };

  const renderSpace = (space: PropertySpace, className?: string, isCorner: boolean = false) => {
    const playersHere = getPlayersAtPosition(space.position);
    const owner = players.find((p) => p.properties.includes(space.id));
    const icon = getSpaceIcon(space);

    return (
      <div
        key={space.id}
        data-testid={`board-space-${space.position}`}
        className={cn(
          "relative flex flex-col bg-white shadow-lg hover:shadow-xl transform transition-all duration-200 hover:-translate-y-1 cursor-pointer border border-gray-300",
          isCorner ? "min-w-[100px] min-h-[100px] rounded-lg" : "min-h-[80px]",
          className
        )}
        onClick={() => onSpaceClick?.(space)}
      >
        {/* Color band for properties */}
        {space.color && VIBRANT_COLOR_MAP[space.color] && !isCorner && (
          <div className={cn("h-5 w-full rounded-t", VIBRANT_COLOR_MAP[space.color])} />
        )}

        {/* Corner spaces special styling */}
        {isCorner && (
          <div className={cn(
            "absolute inset-0 rounded-lg",
            space.type === "go" && "bg-gradient-to-br from-green-100 to-green-200",
            space.type === "jail" && "bg-gradient-to-br from-orange-100 to-orange-200",
            space.type === "parking" && "bg-gradient-to-br from-blue-100 to-blue-200",
            space.type === "gotojail" && "bg-gradient-to-br from-red-100 to-red-200",
          )} />
        )}

        {/* Space content */}
        <div className={cn(
          "flex-1 flex flex-col items-center justify-center p-1 relative z-10",
          isCorner ? "p-3" : "p-1"
        )}>
          {icon && (
            <div className="mb-1">{icon}</div>
          )}
          <span 
            className={cn(
              "font-semibold text-center leading-tight",
              isCorner ? "text-sm" : "text-[10px]",
              "text-gray-800"
            )}
            data-testid={`text-space-name-${space.id}`}
          >
            {space.name}
          </span>
          {space.price && (
            <span 
              className="text-[10px] font-mono text-gray-600 mt-1 font-bold"
              data-testid={`text-space-price-${space.id}`}
            >
              ${space.price}
            </span>
          )}
        </div>

        {/* Owner indicator */}
        {owner && (
          <div
            className="absolute top-1 right-1 w-3 h-3 rounded-full shadow-md ring-2 ring-white"
            style={{ backgroundColor: owner.color }}
            title={`Owned by ${owner.name}`}
            data-testid={`indicator-owner-${space.id}`}
          />
        )}

        {/* Players on this space */}
        {playersHere.length > 0 && (
          <div className="absolute bottom-1 left-0 right-0 flex justify-center gap-1 px-1">
            {playersHere.slice(0, 4).map((player) => {
              const displayInfo = getPlayerDisplayImage(player);
              
              return (
                <div
                  key={player.id}
                  className="relative group"
                >
                  <div
                    className={cn(
                      "w-8 h-8 transform transition-transform group-hover:scale-125 flex items-center justify-center",
                      displayInfo.isAI && "bg-white rounded-full p-1"
                    )}
                    data-testid={`token-player-${player.id}-space-${space.id}`}
                  >
                    <img 
                      src={displayInfo.image} 
                      alt={player.name} 
                      className="w-full h-full object-contain drop-shadow-lg"
                    />
                  </div>
                  <div className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 bg-black text-white text-xs px-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20">
                    {player.name}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const topRow = MONOPOLY_BOARD.slice(20, 31);
  const rightColumn = MONOPOLY_BOARD.slice(31, 40);
  const bottomRow = MONOPOLY_BOARD.slice(0, 11).reverse();
  const leftColumn = MONOPOLY_BOARD.slice(11, 20).reverse();

  return (
    <div className="p-8">
      <div className="transform perspective-1000 rotate-x-2">
        <Card className="p-6 bg-emerald-50 border-4 border-emerald-300" style={{
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.25), 20px 20px 40px rgba(0, 0, 0, 0.2), -10px -10px 30px rgba(0, 0, 0, 0.1)'
        }}>
          {/* Board Grid */}
          <div className="grid grid-cols-[100px_repeat(9,1fr)_100px] grid-rows-[100px_repeat(9,1fr)_100px] gap-0 aspect-square max-w-[800px] mx-auto">
            
            {/* Top-left corner (Free Parking) */}
            <div className="col-start-1 row-start-1">
              {renderSpace(MONOPOLY_BOARD[20], "", true)}
            </div>

            {/* Top row */}
            {topRow.slice(1, 10).map((space, index) => (
              <div key={space.id} style={{ gridColumn: index + 2, gridRow: 1 }}>
                {renderSpace(space)}
              </div>
            ))}

            {/* Top-right corner (Go to Jail) */}
            <div className="col-start-11 row-start-1">
              {renderSpace(MONOPOLY_BOARD[30], "", true)}
            </div>

            {/* Left column */}
            {leftColumn.map((space, index) => (
              <div key={space.id} style={{ gridColumn: 1, gridRow: index + 2 }}>
                {renderSpace(space)}
              </div>
            ))}

            {/* Center area - Monopoly Logo */}
            <div className="col-start-2 col-end-11 row-start-2 row-end-11 flex items-center justify-center bg-gradient-to-br from-emerald-100 via-white to-emerald-50 border-4 border-emerald-200 rounded-xl shadow-inner">
              <div className="text-center space-y-4 p-8">
                <h1 className="text-6xl font-black bg-gradient-to-r from-red-500 to-red-700 bg-clip-text text-transparent transform -skew-y-3 tracking-wider">
                  MONOPOLY
                </h1>
                <p className="text-lg font-semibold text-gray-600 tracking-widest">AI EDITION</p>
                <div className="flex justify-center gap-2 mt-4">
                  <Home className="w-8 h-8 text-green-600" />
                  <DollarSign className="w-8 h-8 text-green-600" />
                  <Home className="w-8 h-8 text-green-600" />
                </div>
              </div>
            </div>

            {/* Right column */}
            {rightColumn.map((space, index) => (
              <div key={space.id} style={{ gridColumn: 11, gridRow: index + 2 }}>
                {renderSpace(space)}
              </div>
            ))}

            {/* Bottom-left corner (Just Visiting/Jail) */}
            <div className="col-start-1 row-start-11">
              {renderSpace(MONOPOLY_BOARD[10], "", true)}
            </div>

            {/* Bottom row */}
            {bottomRow.slice(1, 10).map((space, index) => (
              <div key={space.id} style={{ gridColumn: index + 2, gridRow: 11 }}>
                {renderSpace(space)}
              </div>
            ))}

            {/* Bottom-right corner (GO) */}
            <div className="col-start-11 row-start-11">
              {renderSpace(MONOPOLY_BOARD[0], "", true)}
            </div>
            
          </div>
        </Card>
      </div>
    </div>
  );
}