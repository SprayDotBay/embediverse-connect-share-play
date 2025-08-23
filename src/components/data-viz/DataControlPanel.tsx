
import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Play, Pause, Download, RefreshCw, Filter, BarChart3 } from "lucide-react";

interface DataControlPanelProps {
  isPlaying: boolean;
  onPlayPause: () => void;
  onRefresh: () => void;
  onExport: () => void;
  deviceConnected: boolean;
  updateInterval: number;
  onUpdateIntervalChange: (interval: number) => void;
  viewMode: "cards" | "charts" | "hybrid" | "realtime";
  onViewModeChange: (mode: "cards" | "charts" | "hybrid" | "realtime") => void;
}

export const DataControlPanel: React.FC<DataControlPanelProps> = ({
  isPlaying,
  onPlayPause,
  onRefresh,
  onExport,
  deviceConnected,
  updateInterval,
  onUpdateIntervalChange,
  viewMode,
  onViewModeChange
}) => {
  return (
    <Card className="border-gruvbox-bg2">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg gruvbox-heading">Data Controls</CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant={deviceConnected ? "default" : "secondary"} className="text-xs">
              {deviceConnected ? "Live Data" : "Mock Data"}
            </Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium gruvbox-text">Playback</label>
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={onPlayPause}
                variant={isPlaying ? "destructive" : "default"}
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </Button>
              <Button variant="outline" size="sm" onClick={onRefresh}>
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium gruvbox-text">Update Rate</label>
            <Select value={updateInterval.toString()} onValueChange={(value) => onUpdateIntervalChange(Number(value))}>
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1000">1 second</SelectItem>
                <SelectItem value="2000">2 seconds</SelectItem>
                <SelectItem value="5000">5 seconds</SelectItem>
                <SelectItem value="10000">10 seconds</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium gruvbox-text">View Mode</label>
            <Select value={viewMode} onValueChange={onViewModeChange}>
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cards">Cards Only</SelectItem>
                <SelectItem value="charts">Charts Only</SelectItem>
                <SelectItem value="hybrid">Cards + Charts</SelectItem>
                <SelectItem value="realtime">Real-time Control</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium gruvbox-text">Actions</label>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={onExport}>
                <Download className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm">
                <BarChart3 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
