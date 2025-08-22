import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { 
  Activity, 
  Thermometer, 
  Cpu, 
  HardDrive, 
  Wifi, 
  Battery, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp,
  Clock,
  Zap,
  MemoryStick
} from 'lucide-react';
import { ConnectedDevice, HealthAlert } from './UnifiedControlPanel';

interface HealthMetric {
  timestamp: string;
  cpuUsage: number;
  memoryUsage: number;
  temperature: number;
  freeHeap: number;
  wifiSignal?: number;
  batteryLevel?: number;
}

interface DeviceHealthMonitorProps {
  device: ConnectedDevice;
}

export const DeviceHealthMonitor: React.FC<DeviceHealthMonitorProps> = ({ device }) => {
  const [healthHistory, setHealthHistory] = useState<HealthMetric[]>([]);
  const [isMonitoring, setIsMonitoring] = useState(true);
  const [alerts, setAlerts] = useState<HealthAlert[]>(device.health.alerts);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (isMonitoring) {
      interval = setInterval(() => {
        const newMetric: HealthMetric = {
          timestamp: new Date().toLocaleTimeString(),
          cpuUsage: device.health.cpuUsage + (Math.random() - 0.5) * 10,
          memoryUsage: device.health.memoryUsage + (Math.random() - 0.5) * 5,
          temperature: device.health.temperature + (Math.random() - 0.5) * 3,
          freeHeap: device.health.freeHeap + (Math.random() - 0.5) * 1000,
          wifiSignal: device.health.wifiSignal ? device.health.wifiSignal + (Math.random() - 0.5) * 5 : undefined,
          batteryLevel: device.health.batteryLevel ? device.health.batteryLevel + (Math.random() - 0.5) * 2 : undefined,
        };
        
        // Ensure values stay within realistic ranges
        newMetric.cpuUsage = Math.max(0, Math.min(100, newMetric.cpuUsage));
        newMetric.memoryUsage = Math.max(0, Math.min(100, newMetric.memoryUsage));
        newMetric.temperature = Math.max(20, Math.min(85, newMetric.temperature));
        newMetric.freeHeap = Math.max(0, newMetric.freeHeap);
        
        setHealthHistory(prev => {
          const newHistory = [...prev, newMetric];
          return newHistory.slice(-30); // Keep last 30 readings
        });
        
        // Generate alerts based on thresholds
        const newAlerts: HealthAlert[] = [];
        
        if (newMetric.cpuUsage > 80) {
          newAlerts.push({
            id: `cpu-${Date.now()}`,
            type: 'warning',
            message: `High CPU usage: ${newMetric.cpuUsage.toFixed(1)}%`,
            timestamp: new Date(),
            resolved: false
          });
        }
        
        if (newMetric.temperature > 70) {
          newAlerts.push({
            id: `temp-${Date.now()}`,
            type: 'error',
            message: `High temperature: ${newMetric.temperature.toFixed(1)}°C`,
            timestamp: new Date(),
            resolved: false
          });
        }
        
        if (newMetric.memoryUsage > 90) {
          newAlerts.push({
            id: `mem-${Date.now()}`,
            type: 'error',
            message: `Critical memory usage: ${newMetric.memoryUsage.toFixed(1)}%`,
            timestamp: new Date(),
            resolved: false
          });
        }
        
        if (newMetric.freeHeap < 10000) {
          newAlerts.push({
            id: `heap-${Date.now()}`,
            type: 'warning',
            message: `Low free heap: ${newMetric.freeHeap} bytes`,
            timestamp: new Date(),
            resolved: false
          });
        }
        
        if (newAlerts.length > 0) {
          setAlerts(prev => [...prev.slice(-10), ...newAlerts]); // Keep last 10 alerts
        }
      }, 2000); // Update every 2 seconds
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isMonitoring, device.health]);

  const dismissAlert = (alertId: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, resolved: true } : alert
    ));
  };

  const getHealthStatus = () => {
    const currentMetric = healthHistory[healthHistory.length - 1];
    if (!currentMetric) return 'unknown';
    
    const criticalThresholds = {
      cpu: currentMetric.cpuUsage > 90,
      memory: currentMetric.memoryUsage > 95,
      temperature: currentMetric.temperature > 75,
    };
    
    const warningThresholds = {
      cpu: currentMetric.cpuUsage > 70,
      memory: currentMetric.memoryUsage > 80,
      temperature: currentMetric.temperature > 60,
    };
    
    if (Object.values(criticalThresholds).some(Boolean)) return 'critical';
    if (Object.values(warningThresholds).some(Boolean)) return 'warning';
    return 'good';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'good': return 'text-green-500';
      case 'warning': return 'text-yellow-500';
      case 'critical': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'good': return <CheckCircle className="h-5 w-5" />;
      case 'warning': return <AlertTriangle className="h-5 w-5" />;
      case 'critical': return <AlertTriangle className="h-5 w-5" />;
      default: return <Activity className="h-5 w-5" />;
    }
  };

  const currentMetric = healthHistory[healthHistory.length - 1] || {
    cpuUsage: device.health.cpuUsage,
    memoryUsage: device.health.memoryUsage,
    temperature: device.health.temperature,
    freeHeap: device.health.freeHeap,
    wifiSignal: device.health.wifiSignal,
    batteryLevel: device.health.batteryLevel,
    timestamp: new Date().toLocaleTimeString()
  };

  const healthStatus = getHealthStatus();

  return (
    <div className="space-y-4 h-full flex flex-col">
      {/* Health Status Overview */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm flex items-center gap-2">
              <div className={getStatusColor(healthStatus)}>
                {getStatusIcon(healthStatus)}
              </div>
              Device Health Status
            </CardTitle>
            <div className="flex gap-2">
              <Badge variant={healthStatus === 'good' ? 'default' : 'destructive'}>
                {healthStatus.toUpperCase()}
              </Badge>
              <Button
                onClick={() => setIsMonitoring(!isMonitoring)}
                size="sm"
                variant="outline"
              >
                {isMonitoring ? 'Pause' : 'Resume'}
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Current Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Cpu className="h-4 w-4 text-blue-500" />
              <span className="text-sm font-medium">CPU Usage</span>
            </div>
            <div className="text-2xl font-bold text-blue-500">
              {currentMetric.cpuUsage.toFixed(1)}%
            </div>
            <Progress value={currentMetric.cpuUsage} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <MemoryStick className="h-4 w-4 text-purple-500" />
              <span className="text-sm font-medium">Memory</span>
            </div>
            <div className="text-2xl font-bold text-purple-500">
              {currentMetric.memoryUsage.toFixed(1)}%
            </div>
            <Progress value={currentMetric.memoryUsage} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Thermometer className="h-4 w-4 text-red-500" />
              <span className="text-sm font-medium">Temperature</span>
            </div>
            <div className="text-2xl font-bold text-red-500">
              {currentMetric.temperature.toFixed(1)}°C
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Max: 85°C
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <HardDrive className="h-4 w-4 text-green-500" />
              <span className="text-sm font-medium">Free Heap</span>
            </div>
            <div className="text-2xl font-bold text-green-500">
              {Math.round(currentMetric.freeHeap / 1000)}KB
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Available memory
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Network & Power Status */}
      {(device.health.wifiSignal || device.health.batteryLevel) && (
        <div className="grid grid-cols-2 gap-4">
          {device.health.wifiSignal && (
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Wifi className="h-4 w-4 text-blue-500" />
                  <span className="text-sm font-medium">WiFi Signal</span>
                </div>
                <div className="text-2xl font-bold text-blue-500">
                  {currentMetric.wifiSignal}dBm
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  Signal strength
                </div>
              </CardContent>
            </Card>
          )}

          {device.health.batteryLevel && (
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Battery className="h-4 w-4 text-orange-500" />
                  <span className="text-sm font-medium">Battery</span>
                </div>
                <div className="text-2xl font-bold text-orange-500">
                  {currentMetric.batteryLevel?.toFixed(1)}%
                </div>
                <Progress value={currentMetric.batteryLevel} className="mt-2" />
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Alerts */}
      {alerts.filter(alert => !alert.resolved).length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Active Alerts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {alerts.filter(alert => !alert.resolved).slice(-3).map((alert) => (
              <Alert key={alert.id} variant={alert.type === 'error' ? 'destructive' : 'default'}>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription className="flex items-center justify-between">
                  <span>{alert.message}</span>
                  <Button
                    onClick={() => dismissAlert(alert.id)}
                    size="sm"
                    variant="ghost"
                  >
                    Dismiss
                  </Button>
                </AlertDescription>
              </Alert>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Historical Charts */}
      <Card className="flex-1">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">Performance History</CardTitle>
        </CardHeader>
        <CardContent className="h-full">
          {healthHistory.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={healthHistory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="timestamp" 
                  tick={{ fontSize: 12 }}
                  interval="preserveStartEnd"
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="cpuUsage"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  name="CPU Usage (%)"
                  dot={{ r: 2 }}
                />
                <Line
                  type="monotone"
                  dataKey="memoryUsage"
                  stroke="#8b5cf6"
                  strokeWidth={2}
                  name="Memory Usage (%)"
                  dot={{ r: 2 }}
                />
                <Line
                  type="monotone"
                  dataKey="temperature"
                  stroke="#ef4444"
                  strokeWidth={2}
                  name="Temperature (°C)"
                  dot={{ r: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <TrendingUp className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No Data Yet</h3>
                <p className="text-muted-foreground">
                  Health monitoring data will appear here
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};