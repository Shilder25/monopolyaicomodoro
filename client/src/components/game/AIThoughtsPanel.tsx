import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Brain } from "lucide-react";
import { GameState } from "@shared/schema";

interface AIThoughtsPanelProps {
  gameState: GameState | null;
}

export function AIThoughtsPanel({ gameState }: AIThoughtsPanelProps) {
  const aiThoughts = gameState?.aiThoughts || [];

  // Sort thoughts by timestamp, most recent first
  const sortedThoughts = [...aiThoughts].sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const getAIColor = (playerType: string) => {
    switch (playerType) {
      case "ai_openai":
        return "bg-emerald-500";
      case "ai_claude":
        return "bg-purple-500";
      case "ai_gemini":
        return "bg-blue-500";
      case "ai_grok":
        return "bg-gray-700";
      default:
        return "bg-gray-500";
    }
  };

  const getAILabel = (playerType: string) => {
    switch (playerType) {
      case "ai_openai":
        return "OpenAI GPT";
      case "ai_claude":
        return "Claude";
      case "ai_gemini":
        return "Gemini";
      case "ai_grok":
        return "Grok";
      default:
        return "AI";
    }
  };

  return (
    <Card className="min-h-[24rem] bg-aim-red shadow-lg" style={{ borderRadius: '0', boxShadow: 'inset 0 2px 0 rgba(0,0,0,0.15)' }} data-testid="ai-thoughts-panel">
      <CardHeader className="flex flex-row items-center gap-2 pb-3">
        <Brain className="w-5 h-5 text-white" />
        <CardTitle className="text-lg font-bebas text-aim-ivory tracking-wide">AI Thoughts</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="max-h-[20rem] pr-4">
          {sortedThoughts.length === 0 ? (
            <div 
              className="text-center text-white/70 text-sm py-8"
              data-testid="text-no-thoughts"
            >
              AI players will share their strategic thoughts here...
            </div>
          ) : (
            <div className="space-y-3">
              {sortedThoughts.map((thought, index) => (
                <div 
                  key={`${thought.playerId}-${thought.timestamp}-${index}`}
                  className="bg-black/20 p-3 space-y-2 border border-white/20"
                  style={{ borderRadius: '0' }}
                  data-testid={`ai-thought-${index}`}
                >
                  <div className="flex items-center justify-between">
                    <span 
                      className="font-semibold text-sm text-white font-['Inter',sans-serif]"
                      data-testid={`text-ai-name-${index}`}
                    >
                      {thought.playerName}
                    </span>
                    <Badge 
                      variant="secondary" 
                      className={`${getAIColor(thought.playerType)} text-white text-xs`}
                      data-testid={`badge-ai-type-${index}`}
                    >
                      {getAILabel(thought.playerType)}
                    </Badge>
                  </div>
                  <p 
                    className="text-sm text-white/90 italic leading-relaxed font-['Inter',sans-serif]"
                    data-testid={`text-ai-thought-${index}`}
                  >
                    "{thought.thought}"
                  </p>
                  <span 
                    className="text-xs text-white/60"
                    data-testid={`text-timestamp-${index}`}
                  >
                    {new Date(thought.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}