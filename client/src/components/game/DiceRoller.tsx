import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import diceIcon from "@assets/dice1_1761969095743.png";

interface DiceRollerProps {
  onRoll: () => void;
  diceValues: [number, number] | null;
  disabled?: boolean;
  isRolling?: boolean;
}

export function DiceRoller({ onRoll, diceValues, disabled, isRolling }: DiceRollerProps) {
  const [animating, setAnimating] = useState(false);

  const handleRoll = () => {
    setAnimating(true);
    onRoll();
    setTimeout(() => setAnimating(false), 600);
  };

  const renderDie = (value: number, index: number) => {
    const dots: Record<number, [number, number][]> = {
      1: [[50, 50]],
      2: [[25, 25], [75, 75]],
      3: [[25, 25], [50, 50], [75, 75]],
      4: [[25, 25], [75, 25], [25, 75], [75, 75]],
      5: [[25, 25], [75, 25], [50, 50], [25, 75], [75, 75]],
      6: [[25, 25], [75, 25], [25, 50], [75, 50], [25, 75], [75, 75]],
    };

    return (
      <div
        key={index}
        data-testid={`dice-${index + 1}`}
        className={cn(
          "relative w-20 h-20 bg-white border-2 border-gray-300 rounded-lg shadow-lg",
          animating && "animate-spin"
        )}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full">
          {dots[value]?.map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="8"
              fill="currentColor"
              className="text-gray-800"
            />
          ))}
        </svg>
      </div>
    );
  };

  return (
    <Card className="bg-aim-red shadow-lg" style={{ borderRadius: '0', boxShadow: 'inset 0 2px 0 rgba(0,0,0,0.15)' }}>
      <CardContent className="p-6 space-y-4">
        <div className="flex justify-center items-center gap-4">
          {diceValues ? (
            <>
              {renderDie(diceValues[0], 0)}
              {renderDie(diceValues[1], 1)}
            </>
          ) : (
            <div className="w-20 h-20 flex items-center justify-center border-2 border-dashed border-muted rounded-lg">
              <img src={diceIcon} alt="Dice" className="w-10 h-10" />
            </div>
          )}
        </div>

        {diceValues && (
          <div className="text-center">
            <p
              className="text-4xl font-mono font-bold text-primary"
              data-testid="text-dice-total"
            >
              {diceValues[0] + diceValues[1]}
            </p>
            <p className="text-sm text-white" data-testid="text-dice-label">Total</p>
          </div>
        )}

        <Button
          data-testid="button-roll-dice"
          onClick={handleRoll}
          disabled={disabled || animating}
          className="w-full"
          size="lg"
        >
          <img src={diceIcon} alt="Dice" className="w-4 h-4 mr-2" />
          {isRolling ? "Rolling..." : "Roll Dice"}
        </Button>
      </CardContent>
    </Card>
  );
}
