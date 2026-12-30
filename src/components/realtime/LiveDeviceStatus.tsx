import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Wifi, WifiOff, Battery, Signal, Clock, RefreshCw } from 'lucide-react';
import { useDeviceStore } from '@/stores/deviceStore';
import { useRealtimeDevice } from '@/hooks/realtime/useRealtimeDevice';
import { cn } from '@/lib/utils';

interface LiveDeviceStatusProps {
  deviceId?: string;
  className?: string;
  showControls?: boolean;
}

export const LiveDeviceStatus: React.FC<LiveDeviceStatusProps> = ({
  deviceId,
  className,
  showControls = true,
}) => {
  const { devices, activeDeviceId } = useDeviceStore();
  const { isConnected, requestDeviceStatus } = useRealtimeDevice();
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  const targetDeviceId = deviceId || activeDeviceId;
  const device = targetDeviceId ? devices.find(d => d.id === targetDeviceId) : null;

  // Update timestamp when device data changes
  useEffect(() => {
    if (device) {
      setLastUpdate(new Date());
    }
  }, [device?.data, device?.status]);

  const handleRefresh = () => {
    if (targetDeviceId && isConnected) {
      requestDeviceStatus(targetDeviceId);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected':
        return 'bg-green-500';
      case 'connecting':
        return 'bg-yellow-500';
      case 'disconnected':
        return 'bg-gray-500';
      case 'error':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected':
        return <Wifi className="h-4 w-4" />;
      case 'connecting':
        return <RefreshCw className="h-4 w-4 animate-spin" />;
      default:
        return <WifiOff className="h-4 w-4" />;
    }
  };

  const formatUptime = (uptime?: number) => {
    if (!uptime) return 'Unknown';
    
    const hours = Math.floor(uptime / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    const seconds = uptime % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
  };

  if (!device) {
    return (
      <Card className={cn('w-full', className)}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <WifiOff className="h-5 w-5 text-muted-foreground" />
            No Device Selected
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Select a device to view live status information.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn('w-full', className)}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            {getStatusIcon(device.status)}
            {device.name}
          </CardTitle>
          {showControls && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleRefresh}
              disabled={!isConnected}
              className="h-8 w-8 p-0"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Status Badge */}
        <div className="flex items-center gap-2">
          <div className={cn('w-2 h-2 rounded-full', getStatusColor(device.status))} />
          <Badge variant={device.status === 'connected' ? 'default' : 'secondary'}>
            {device.status.charAt(0).toUpperCase() + device.status.slice(1)}
          </Badge>
          <span className="text-xs text-muted-foreground">
            Last seen: {device.lastSeen.toLocaleTimeString()}
          </span>
        </div>

        {/* Device Info Grid */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          {/* Battery Level */}
          {device.batteryLevel !== undefined && (
            <div className="flex items-center gap-2">
              <Battery className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Battery:</span>
              <span className={cn(
                device.batteryLevel > 20 ? 'text-green-600' : 'text-red-600'
              )}>
                {device.batteryLevel}%
              </span>
            </div>
          )}

          {/* Signal Strength */}
          {device.data?.signalStrength && (
            <div className="flex items-center gap-2">
              <Signal className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Signal:</span>
              <span>{String(device.data.signalStrength)}%</span>
            </div>
          )}

          {/* Uptime */}
          {device.data?.uptime && (
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Uptime:</span>
              <span>{formatUptime(Number(device.data.uptime))}</span>
            </div>
          )}

          {/* IP Address */}
          {device.ipAddress && (
            <div className="flex items-center gap-2">
              <Wifi className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">IP:</span>
              <span className="font-mono text-xs">{device.ipAddress}</span>
            </div>
          )}

          {/* Firmware Version */}
          {device.firmwareVersion && (
            <div className="flex items-center gap-2">
              <span className="font-medium">Firmware:</span>
              <span className="text-xs">{device.firmwareVersion}</span>
            </div>
          )}

          {/* Connection Type */}
          <div className="flex items-center gap-2">
            <span className="font-medium">Type:</span>
            <Badge variant="outline" className="text-xs">
              {device.type.toUpperCase()}
            </Badge>
          </div>
        </div>

        {/* Error Display */}
        {device.data?.lastError && (
          <div className="p-2 bg-destructive/10 border border-destructive/20 rounded-md">
            <p className="text-xs text-destructive font-medium">Last Error:</p>
            <p className="text-xs text-destructive">{String(device.data.lastError)}</p>
            {device.data?.errorTime && (
              <p className="text-xs text-muted-foreground mt-1">
                {new Date(String(device.data.errorTime)).toLocaleString()}
              </p>
            )}
          </div>
        )}

        {/* WebSocket Status */}
        <div className="pt-2 border-t">
          <div className="flex items-center gap-2 text-xs">
            <div className={cn(
              'w-1.5 h-1.5 rounded-full',
              isConnected ? 'bg-green-500' : 'bg-red-500'
            )} />
            <span className="text-muted-foreground">
              WebSocket: {isConnected ? 'Connected' : 'Disconnected'}
            </span>
            <span className="text-muted-foreground ml-auto">
              Updated: {lastUpdate.toLocaleTimeString()}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};