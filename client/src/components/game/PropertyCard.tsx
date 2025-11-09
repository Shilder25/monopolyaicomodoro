import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PropertySpace } from "@shared/schema";
import { Building, Train, Zap, DollarSign, Gift, Diamond, Ban, ParkingCircle, CircleDollarSign, Lock } from "lucide-react";

interface PropertyCardProps {
  property: PropertySpace | null;
  owner?: { name: string; color: string };
  canBuy?: boolean;
  onBuy?: () => void;
}

const COLOR_MAP: Record<string, string> = {
  brown: "#8B4513",
  lightblue: "#87CEEB",
  pink: "#FF69B4",
  orange: "#FFA500",
  red: "#DC143C",
  yellow: "#FFD700",
  green: "#228B22",
  darkblue: "#00008B",
  railroad: "#2C2C2C",
  utility: "#808080",
};

export function PropertyCard({ property, owner, canBuy, onBuy }: PropertyCardProps) {
  if (!property) {
    return (
      <Card className="bg-aim-red shadow-lg" style={{ borderRadius: '0', boxShadow: 'inset 0 2px 0 rgba(0,0,0,0.15)' }} data-testid="property-card-empty">
        <CardContent className="p-8 flex items-center justify-center text-white">
          <p className="text-base font-bebas tracking-wide" data-testid="text-no-property">Select a property to view details</p>
        </CardContent>
      </Card>
    );
  }

  const getIcon = () => {
    if (property.type === "railroad") return <Train className="w-5 h-5" />;
    if (property.type === "utility") return <Zap className="w-5 h-5" />;
    if (property.type === "property") return <Building className="w-5 h-5" />;
    if (property.type === "chance") return <Diamond className="w-5 h-5" />;
    if (property.type === "community") return <Gift className="w-5 h-5" />;
    if (property.type === "tax") return <Ban className="w-5 h-5" />;
    if (property.type === "gotojail") return <Lock className="w-5 h-5" />;
    if (property.name === "Free Parking") return <ParkingCircle className="w-5 h-5" />;
    if (property.name === "GO") return <CircleDollarSign className="w-5 h-5" />;
    if (property.name === "Jail") return <Lock className="w-5 h-5" />;
    return <DollarSign className="w-5 h-5" />;
  };

  // Check if this is a special space (non-property)
  const isSpecialSpace = property.type === "chance" || 
                         property.type === "community" || 
                         property.type === "tax" || 
                         property.type === "gotojail" ||
                         property.name === "Free Parking" ||
                         property.name === "GO" ||
                         property.name === "Jail";

  // Get description for special spaces
  const getSpecialSpaceDescription = () => {
    if (property.type === "chance") {
      return "Draw a Chance card. These cards can help or hinder your progress. (Coming soon)";
    }
    if (property.type === "community") {
      return "Draw a Community Chest card. These cards typically provide benefits or penalties. (Coming soon)";
    }
    if (property.type === "tax") {
      const taxAmount = property.name === "Income Tax" ? 200 : 100;
      return `Pay $${taxAmount} in taxes. This amount is automatically deducted when you land here.`;
    }
    if (property.type === "gotojail") {
      return "Go directly to Jail. Do not pass GO, do not collect $200.";
    }
    if (property.name === "Free Parking") {
      return "No action required. Rest and relax! This is a safe space on the board.";
    }
    if (property.name === "GO") {
      return "Collect $200 when passing or landing here. This is the starting point of your journey around the board.";
    }
    if (property.name === "Jail") {
      return "Just visiting if you land here normally. You're only in Jail if sent here by the 'Go to Jail' space or a card.";
    }
    return "";
  };

  return (
    <Card className="bg-aim-red shadow-lg" style={{ borderRadius: '0', boxShadow: 'inset 0 2px 0 rgba(0,0,0,0.15)' }} data-testid="property-card">
      {/* Color band */}
      {property.color && COLOR_MAP[property.color] && (
        <div
          className="h-4"
          style={{ backgroundColor: COLOR_MAP[property.color] }}
        />
      )}

      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="font-bebas text-xl flex items-center gap-2 text-aim-ivory tracking-wide" data-testid="text-property-name">
            {getIcon()}
            {property.name}
          </CardTitle>
          {owner && (
            <Badge
              variant="secondary"
              className="text-xs"
              style={{ backgroundColor: owner.color + "20", color: owner.color }}
              data-testid="badge-property-owner"
            >
              {owner.name}
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Special space description */}
        {isSpecialSpace && (
          <div className="bg-black/20 p-3" style={{ borderRadius: '0' }}>
            <p className="text-sm text-white leading-relaxed" data-testid="text-special-space-description">
              {getSpecialSpaceDescription()}
            </p>
          </div>
        )}
        {/* Price */}
        {property.price && (
          <div className="flex justify-between items-center">
            <span className="text-sm text-white">Price</span>
            <span className="font-mono font-bold text-lg text-white" data-testid="text-property-price">
              ${property.price}
            </span>
          </div>
        )}

        {/* Rent */}
        {property.rent && property.rent.length > 0 && (
          <div className="space-y-2">
            <span className="text-sm font-medium text-white">Rent</span>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex justify-between">
                <span className="text-white">Base:</span>
                <span className="font-mono text-white">${property.rent[0]}</span>
              </div>
              {property.type === "property" && (
                <>
                  <div className="flex justify-between">
                    <span className="text-white">1 House:</span>
                    <span className="font-mono text-white">${property.rent[1]}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white">2 Houses:</span>
                    <span className="font-mono text-white">${property.rent[2]}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white">3 Houses:</span>
                    <span className="font-mono text-white">${property.rent[3]}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white">4 Houses:</span>
                    <span className="font-mono text-white">${property.rent[4]}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white">Hotel:</span>
                    <span className="font-mono text-white">${property.rent[5]}</span>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* House cost */}
        {property.houseCost && (
          <div className="flex justify-between items-center">
            <span className="text-sm text-white">House Cost</span>
            <span className="font-mono font-bold text-white">${property.houseCost}</span>
          </div>
        )}

        {/* Mortgage value */}
        {property.mortgageValue && (
          <div className="flex justify-between items-center">
            <span className="text-sm text-white">Mortgage</span>
            <span className="font-mono text-white">${property.mortgageValue}</span>
          </div>
        )}

        {/* Buy button */}
        {canBuy && onBuy && (
          <Button
            data-testid="button-buy-property"
            onClick={onBuy}
            className="w-full bg-gradient-to-r from-[#007bff] to-[#0056b3] hover:from-[#0056b3] hover:to-[#004085] text-white font-bold"
            size="lg"
          >
            Buy Property
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
