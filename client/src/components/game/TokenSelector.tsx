import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { PlayerTokenType } from "@shared/schema";
import { ALL_TOKENS, getPlayerTokenImage, getPlayerTokenName } from "@/lib/tokenUtils";
import { cn } from "@/lib/utils";

interface TokenSelectorProps {
  selectedToken: PlayerTokenType | null;
  onSelect: (token: PlayerTokenType) => void;
  disabled?: boolean;
}

export function TokenSelector({ selectedToken, onSelect, disabled }: TokenSelectorProps) {
  return (
    <div className="space-y-3">
      <Label className="text-base font-serif text-aim-cream">Choose Your Game Piece</Label>
      <div className="grid grid-cols-3 gap-3">
        {ALL_TOKENS.map((token) => {
          const tokenImage = getPlayerTokenImage(token);
          const tokenName = getPlayerTokenName(token);
          const isSelected = selectedToken === token;

          return (
            <Card
              key={token}
              data-testid={`token-option-${token}`}
              className={cn(
                "cursor-pointer transition-all hover-elevate h-[180px]",
                isSelected && "ring-4 ring-primary scale-105",
                disabled && "opacity-50 cursor-not-allowed"
              )}
              onClick={() => !disabled && onSelect(token)}
            >
              <CardContent className="p-4 flex flex-col items-center justify-center gap-2 h-full">
                <div className="w-28 h-28 flex items-center justify-center flex-shrink-0">
                  <img 
                    src={tokenImage} 
                    alt={tokenName} 
                    className="w-24 h-24 object-contain drop-shadow-lg"
                  />
                </div>
                <span className="text-sm font-medium text-center leading-tight">{tokenName}</span>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
