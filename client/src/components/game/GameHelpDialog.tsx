import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { HelpCircle } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

export function GameHelpDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          data-testid="button-help"
          className="w-full"
        >
          <HelpCircle className="h-4 w-4 mr-2" />
          Game Help
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[85vh]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-serif">How to Play AI Monopoly</DialogTitle>
          <DialogDescription>
            Learn the game rules, controls and interface
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-[60vh] pr-4">
          <div className="space-y-6">
            {/* Game Objective */}
            <section>
              <h3 className="text-lg font-semibold mb-2 text-foreground">Objective</h3>
              <p className="text-sm text-muted-foreground">
                Be the last player standing! Buy properties, collect rent, and bankrupt your opponents.
              </p>
            </section>

            {/* First Round Rule */}
            <section>
              <h3 className="text-lg font-semibold mb-2 text-foreground">First Lap Rule</h3>
              <p className="text-sm text-muted-foreground mb-2">
                You cannot purchase properties until completing your first lap around the board. Roll the dice and pass GO to unlock purchases!
              </p>
            </section>

            {/* Turn Timer */}
            <section>
              <h3 className="text-lg font-semibold mb-2 text-foreground">Turn Timer</h3>
              <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                <li>Each human player has 60 seconds per turn</li>
                <li>Yellow warning appears at 30 seconds remaining</li>
                <li>Red alert at 15 seconds remaining</li>
                <li>Turn automatically ends at 0 seconds</li>
              </ul>
            </section>

            {/* Controls */}
            <section>
              <h3 className="text-lg font-semibold mb-2 text-foreground">Controls and Buttons</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-start gap-2">
                  <span className="font-semibold min-w-[120px] text-foreground">Roll Dice:</span>
                  <span className="text-muted-foreground">Roll two dice to move around the board</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-semibold min-w-[120px] text-foreground">Buy:</span>
                  <span className="text-muted-foreground">Purchase the property you're standing on (after first lap)</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-semibold min-w-[120px] text-foreground">Pass:</span>
                  <span className="text-muted-foreground">Decline to purchase the property</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-semibold min-w-[120px] text-foreground">End Turn:</span>
                  <span className="text-muted-foreground">Finish your turn and pass to the next player</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-semibold min-w-[120px] text-foreground">Switch View:</span>
                  <span className="text-muted-foreground">Toggle between 3D isometric and classic vintage board</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-semibold min-w-[120px] text-foreground">Rotate Board:</span>
                  <span className="text-muted-foreground">Rotate the classic board for better viewing angle</span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="font-semibold min-w-[120px] text-foreground">Toggle Theme:</span>
                  <span className="text-muted-foreground">Switch between light and dark theme</span>
                </div>
              </div>
            </section>

            {/* Interface Layout */}
            <section>
              <h3 className="text-lg font-semibold mb-2 text-foreground">Interface Guide</h3>
              <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                <li><strong>Left Panel:</strong> Player list with cash, properties and turn indicator</li>
                <li><strong>Center:</strong> Game board (3D or Classic view)</li>
                <li><strong>Right Panel:</strong> Control buttons, current turn info and event log</li>
                <li><strong>Top Bar:</strong> Theme toggle, board view switcher and exit button</li>
              </ul>
            </section>

            {/* Player Tokens */}
            <section>
              <h3 className="text-lg font-semibold mb-2 text-foreground">Player Tokens</h3>
              <p className="text-sm text-muted-foreground mb-2">
                Six unique tokens available: Car (red), Ship (blue), Dog (orange), Cat (green), Crown (purple), and Zap (yellow).
              </p>
              <p className="text-sm text-muted-foreground">
                Human players select their token in the lobby. AI player tokens are auto-assigned.
              </p>
            </section>

            {/* Property Ownership */}
            <section>
              <h3 className="text-lg font-semibold mb-2 text-foreground">Property Ownership</h3>
              <p className="text-sm text-muted-foreground">
                Owned properties display a green house icon on the classic board. Hover over any property to see details!
              </p>
            </section>

            {/* Winning */}
            <section>
              <h3 className="text-lg font-semibold mb-2 text-foreground">Winning the Game</h3>
              <p className="text-sm text-muted-foreground">
                The last player remaining (not bankrupt) wins! Players go bankrupt when they cannot pay rent or other fees.
              </p>
            </section>

            {/* Tips */}
            <section>
              <h3 className="text-lg font-semibold mb-2 text-foreground">Tips</h3>
              <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                <li>Hover over buttons to see helpful tooltips</li>
                <li>Watch the event log to track game actions</li>
                <li>Monitor your cash and opponents' properties</li>
                <li>Complete property sets to maximize rent collection</li>
              </ul>
            </section>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
