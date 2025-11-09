import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Dices, Home, DollarSign, X, Flag } from "lucide-react";

interface ControlPanelProps {
  canRoll: boolean;
  canBuy: boolean;
  canEndTurn: boolean;
  onRoll: () => void;
  onBuy: () => void;
  onPass: () => void;
  onEndTurn: () => void;
  turnInfo: string;
}

export function ControlPanel({
  canRoll,
  canBuy,
  canEndTurn,
  onRoll,
  onBuy,
  onPass,
  onEndTurn,
  turnInfo,
}: ControlPanelProps) {
  return (
    <Card className="bg-aim-red" style={{ borderRadius: '0', boxShadow: 'inset 0 2px 0 rgba(0,0,0,0.15)' }}>
      <CardHeader className="pb-3">
        <CardTitle className="font-['Bebas_Neue',sans-serif] text-lg text-aim-ivory" data-testid="text-control-title">Actions</CardTitle>
        <p className="text-sm text-white font-['Inter',sans-serif]" data-testid="text-control-turn-info">{turnInfo}</p>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Secondary actions */}
        <div className="grid grid-cols-2 gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                data-testid="button-action-buy"
                onClick={onBuy}
                disabled={!canBuy}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <Home className="w-4 h-4 mr-2" />
                Buy
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Purchase the property you're standing on</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                data-testid="button-action-pass"
                onClick={onPass}
                disabled={!canBuy}
                className="bg-transparent text-white border-2 border-white hover:bg-white/10"
              >
                <X className="w-4 h-4 mr-2" />
                Pass
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Decline to buy the property</p>
            </TooltipContent>
          </Tooltip>
        </div>

        {/* End turn */}
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              data-testid="button-action-end-turn"
              onClick={onEndTurn}
              disabled={!canEndTurn}
              className="w-full bg-aim-cream text-black hover:bg-aim-cream/90 disabled:opacity-100 disabled:bg-gray-400 disabled:text-gray-700"
            >
              <Flag className="w-4 h-4 mr-2" />
              End Turn
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>End your turn and pass to the next player</p>
          </TooltipContent>
        </Tooltip>
      </CardContent>
    </Card>
  );
}
