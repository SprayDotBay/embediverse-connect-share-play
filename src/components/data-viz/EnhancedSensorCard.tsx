
import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronDown, ChevronUp, TrendingUp, TrendingDown, Minus, AlertTriangle } from "lucide-react";

interface EnhancedSensorCardProps {
  id: number;
  name: string;
  value: number;
  unit: string;
  status: "normal" | "high" | "low" | "critical";
  min: number;
  max: number;
  trend?: "up" | "down" | "stable";
  lastUpdate?: string;
  isPriority?: boolean;
  deviceConnected?: boolean;
}

export const EnhancedSensorCard: React.FC<EnhancedSensorCardProps> = ({
  name,
  value,
  unit,
  status,
  min,
  max,
  trend = "stable",
  lastUpdate,
  isPriority = false,
  deviceConnected = false
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "critical": return "bg-red-error/20 text-red-error border-red-error/50";
      case "high": return "bg-orange-warning/20 text-orange-warning border-orange-warning/50";
      case "low": return "bg-blue-deep/20 text-blue-deep border-blue-deep/50";
      default: return "bg-green-success/20 text-green-success border-green-success/50";
    }
  };

  const getTrendIcon = () => {
    switch (trend) {
      case "up": return <TrendingUp className="h-3 w-3" />;
      case "down": return <TrendingDown className="h-3 w-3" />;
      default: return <Minus className="h-3 w-3" />;
    }
  };

  return (
    <Card className={`transition-all duration-200 hover:shadow-md ${isPriority ? 'ring-2 ring-gruvbox-orange/50' : ''}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CardTitle className="text-base font-gruvbox">{name}</CardTitle>
            {!deviceConnected && (
              <AlertTriangle className="h-4 w-4 text-orange-warning" />
            )}
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className={`text-xs border ${getStatusColor(status)}`}>
              {status}
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="h-6 w-6 p-0"
            >
              {isExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </Button>
          </div>
        </div>
        <CardDescription className="flex items-center gap-1">
          <span>{unit}</span>
          {getTrendIcon()}
          <span className="text-xs text-muted-foreground">
            {deviceConnected ? "Live" : "Mock"}
          </span>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex justify-between items-baseline mb-3">
          <div className="text-3xl font-bold gruvbox-text">
            {value.toFixed(1)}
            <span className="text-base font-normal text-muted-foreground ml-1">
              {unit}
            </span>
          </div>
        </div>
        
        <div className="w-full bg-muted rounded-full h-2 mb-2">
          <div 
            className={`h-2 rounded-full transition-all duration-300 ${
              status === "normal" 
                ? "bg-green-success" 
                : status === "high" || status === "low"
                ? "bg-orange-warning" 
                : "bg-red-error"
            }`} 
            style={{ 
              width: `${Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100))}%` 
            }}
          />
        </div>
        
        <div className="flex justify-between text-xs text-muted-foreground mb-2">
          <span>Min: {min}</span>
          <span>Max: {max}</span>
        </div>

        {isExpanded && (
          <div className="mt-4 pt-3 border-t border-gruvbox-bg2 space-y-2 animate-fade-in">
            <div className="flex justify-between text-sm">
              <span>Last Update:</span>
              <span>{lastUpdate || "Just now"}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Data Source:</span>
              <span className={deviceConnected ? "text-green-success" : "text-orange-warning"}>
                {deviceConnected ? "ESP32 Device" : "Mock Data"}
              </span>
            </div>
            <div className="flex gap-2 mt-3">
              <Button variant="outline" size="sm" className="flex-1">
                View History
              </Button>
              <Button variant="outline" size="sm" className="flex-1">
                Set Alert
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
