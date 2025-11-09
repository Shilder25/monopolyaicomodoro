import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Send, MessageCircle, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatMessage {
  id: string;
  playerId: string;
  playerName: string;
  playerColor: string;
  message: string;
  timestamp: string;
}

interface ChatInterfaceProps {
  messages: ChatMessage[];
  currentPlayerId: string;
  currentPlayerName: string;
  currentPlayerColor: string;
  onSendMessage?: (message: string) => void;
}

export function ChatInterface({
  messages,
  currentPlayerId,
  currentPlayerName,
  currentPlayerColor,
  onSendMessage,
}: ChatInterfaceProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [inputMessage, setInputMessage] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (inputMessage.trim() && onSendMessage) {
      onSendMessage(inputMessage.trim());
      setInputMessage("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Card className="flex flex-col" data-testid="card-chat-interface">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="font-serif text-lg flex items-center gap-2">
            <MessageCircle className="w-4 h-4" />
            Chat
          </CardTitle>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={() => setIsExpanded(!isExpanded)}
            data-testid="button-toggle-chat"
          >
            {isExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </Button>
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent className="flex flex-col gap-3 flex-1">
          {/* Messages */}
          <ScrollArea className="h-48" ref={scrollRef} data-testid="scroll-chat-messages">
            <div className="space-y-3 pr-3">
              {messages.length === 0 ? (
                <p 
                  className="text-sm text-muted-foreground text-center py-4"
                  data-testid="text-no-messages"
                >
                  No messages yet. Say hello!
                </p>
              ) : (
                messages.map((msg) => {
                  const isCurrentUser = msg.playerId === currentPlayerId;

                  return (
                    <div
                      key={msg.id}
                      className={cn(
                        "flex gap-2",
                        isCurrentUser && "flex-row-reverse"
                      )}
                      data-testid={`message-${msg.id}`}
                    >
                      <Avatar 
                        className="w-6 h-6 border flex-shrink-0"
                        style={{ borderColor: msg.playerColor }}
                        data-testid={`avatar-message-${msg.id}`}
                      >
                        <AvatarFallback
                          style={{ backgroundColor: msg.playerColor, fontSize: "10px" }}
                        >
                          {msg.playerName.charAt(0)}
                        </AvatarFallback>
                      </Avatar>

                      <div
                        className={cn(
                          "flex flex-col gap-1 max-w-[75%]",
                          isCurrentUser && "items-end"
                        )}
                      >
                        <div className="flex items-center gap-1">
                          <span 
                            className="text-xs font-medium"
                            style={{ color: msg.playerColor }}
                            data-testid={`text-message-player-${msg.id}`}
                          >
                            {msg.playerName}
                          </span>
                          <span 
                            className="text-xs text-muted-foreground"
                            data-testid={`text-message-time-${msg.id}`}
                          >
                            {new Date(msg.timestamp).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </div>

                        <div
                          className={cn(
                            "px-3 py-2 rounded-lg text-sm",
                            isCurrentUser
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted"
                          )}
                          data-testid={`text-message-content-${msg.id}`}
                        >
                          {msg.message}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </ScrollArea>

          {/* Input */}
          <div className="flex gap-2">
            <Input
              placeholder="Type a message..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1"
              data-testid="input-chat-message"
            />
            <Button
              onClick={handleSend}
              disabled={!inputMessage.trim()}
              size="icon"
              data-testid="button-send-message"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
