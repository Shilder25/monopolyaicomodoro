import { useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Dices, Home, DollarSign, TrendingUp, Lock, Trophy } from "lucide-react";

interface GameEvent {
  id: string;
  type: "roll" | "buy" | "rent" | "jail" | "pass" | "win" | "general";
  message: string;
  timestamp: string;
  playerColor?: string;
}

interface EventLogProps {
  events: GameEvent[];
}

export function EventLog({ events }: EventLogProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [events]);

  const getEventIcon = (type: GameEvent["type"]) => {
    switch (type) {
      case "roll":
        return <Dices className="w-3 h-3" />;
      case "buy":
        return <Home className="w-3 h-3" />;
      case "rent":
        return <DollarSign className="w-3 h-3" />;
      case "jail":
        return <Lock className="w-3 h-3" />;
      case "pass":
        return <TrendingUp className="w-3 h-3" />;
      case "win":
        return <Trophy className="w-3 h-3" />;
      default:
        return null;
    }
  };

  const getEventColor = (type: GameEvent["type"]) => {
    switch (type) {
      case "buy":
        return "default";
      case "rent":
        return "destructive";
      case "jail":
        return "destructive";
      case "pass":
        return "secondary";
      case "win":
        return "default";
      default:
        return "secondary";
    }
  };

  return (
    <Card className="min-h-[24rem] bg-aim-red shadow-lg" style={{ borderRadius: '0', boxShadow: 'inset 0 2px 0 rgba(0,0,0,0.15)' }}>
      <CardHeader className="pb-3">
        <CardTitle className="font-bebas text-lg text-aim-ivory tracking-wide">Event Log</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="max-h-[20rem] px-4" ref={scrollRef} data-testid="scroll-event-log">
          <div className="space-y-2 pb-4">
            {events.length === 0 ? (
              <p className="text-sm text-white/70 text-center py-8" data-testid="text-no-events">
                No events yet. Start playing!
              </p>
            ) : (
              events.map((event) => (
                <div
                  key={event.id}
                  data-testid={`event-${event.id}`}
                  className="flex items-start gap-2 p-2 hover-elevate"
                  style={{ borderRadius: '0' }}
                >
                  <Badge variant={getEventColor(event.type)} className="mt-0.5">
                    {getEventIcon(event.type)}
                  </Badge>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm leading-tight text-white" data-testid={`text-event-message-${event.id}`}>{event.message}</p>
                    <span className="text-xs text-white/60" data-testid={`text-event-time-${event.id}`}>
                      {new Date(event.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  {event.playerColor && (
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0 mt-1"
                      style={{ backgroundColor: event.playerColor }}
                    />
                  )}
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
