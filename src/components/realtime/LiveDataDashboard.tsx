import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { useRealtimeDevice } from '@/hooks/realtime/useRealtimeDevice';
import { useMqttClient } from '@/hooks/mqtt/useMqttClient';
import { useAdvancedWebSocket } from '@/hooks/realtime/useAdvancedWebSocket';
import { DataStreamingChart } from './DataStreamingChart';
import { AlertTriangle, Play, Pause, Download, Settings, Wifi, Activity, Zap } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export interface SensorDataPoint {
  timestamp: number;
  deviceId: string;
  sensorType: string;
  value: number;
  unit: string;
  quality: 'good' | 'warning' | 'critical';
}

export interface AlertThreshold {
  sensorType: string;
  min?: number;
  max?: number;
  enabled: boolean;
  severity: 'warning' | 'critical';
}

export interface DashboardConfig {
  updateInterval: number; // milliseconds
  dataRetention: number; // minutes
  maxDataPoints: number;
  enableAlerts: boolean;
  enableAutoScale: boolean;
  samplingRate: number; // Hz
}

const LiveDataDashboard: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [dataPoints, setDataPoints] = useState<SensorDataPoint[]>([]);
  const [selectedDevices, setSelectedDevices] = useState<string[]>([]);
  const [alertThresholds, setAlertThresholds] = useState<AlertThreshold[]>([
    { sensorType: 'temperature', min: 0, max: 50, enabled: true, severity: 'warning' },
    { sensorType: 'humidity', min: 20, max: 80, enabled: true, severity: 'warning' },
    { sensorType: 'pressure', min: 900, max: 1100, enabled: false, severity: 'critical' },
  ]);
  
  const [config, setConfig] = useState<DashboardConfig>({
    updateInterval: 1000,
    dataRetention: 60,
    maxDataPoints: 1000,
    enableAlerts: true,
    enableAutoScale: true,
    samplingRate: 1,
  });

  const realtimeDevice = useRealtimeDevice();
  const mqttClient = useMqttClient('ws://localhost:8083/mqtt');
  const advancedWs = useAdvancedWebSocket('ws://localhost:8080', {
    enableCompression: true,
    enableCollaboration: true,
  });

  // Memoized filtered data for performance
  const filteredData = useMemo(() => {
    const cutoffTime = Date.now() - (config.dataRetention * 60 * 1000);
    return dataPoints
      .filter(point => point.timestamp >= cutoffTime)
      .filter(point => selectedDevices.length === 0 || selectedDevices.includes(point.deviceId))
      .slice(0, config.maxDataPoints);
  }, [dataPoints, selectedDevices, config.dataRetention, config.maxDataPoints]);

  // Group data by sensor type for charts
  const chartData = useMemo(() => {
    const grouped = new Map<string, SensorDataPoint[]>();
    filteredData.forEach(point => {
      const key = `${point.sensorType}_${point.deviceId}`;
      if (!grouped.has(key)) {
        grouped.set(key, []);
      }
      grouped.get(key)!.push(point);
    });
    return grouped;
  }, [filteredData]);

  // Check alert thresholds
  const checkAlerts = useCallback((point: SensorDataPoint) => {
    if (!config.enableAlerts) return;

    const threshold = alertThresholds.find(t => 
      t.sensorType === point.sensorType && t.enabled
    );

    if (!threshold) return;

    let isAlert = false;
    let message = '';

    if (threshold.min !== undefined && point.value < threshold.min) {
      isAlert = true;
      message = `${point.sensorType} below minimum (${point.value} < ${threshold.min})`;
    } else if (threshold.max !== undefined && point.value > threshold.max) {
      isAlert = true;
      message = `${point.sensorType} above maximum (${point.value} > ${threshold.max})`;
    }

    if (isAlert) {
      toast({
        title: `Sensor Alert - ${point.deviceId}`,
        description: message,
        variant: threshold.severity === 'critical' ? 'destructive' : 'default',
      });
    }
  }, [alertThresholds, config.enableAlerts]);

  // Add new data point
  const addDataPoint = useCallback((point: SensorDataPoint) => {
    checkAlerts(point);
    
    setDataPoints(prev => {
      const newPoints = [point, ...prev];
      // Keep only the most recent points
      return newPoints.slice(0, config.maxDataPoints);
    });
  }, [checkAlerts, config.maxDataPoints]);

  // Start/stop recording
  const toggleRecording = useCallback(() => {
    setIsRecording(!isRecording);
    
    if (!isRecording) {
      // Connect to data sources
      realtimeDevice.connect();
      mqttClient.connect();
      advancedWs.connect();
    } else {
      // Disconnect from data sources
      realtimeDevice.disconnect();
      mqttClient.disconnect();
      advancedWs.disconnect();
    }
  }, [isRecording, realtimeDevice, mqttClient, advancedWs]);

  // Export data as CSV
  const exportData = useCallback(() => {
    const csvHeader = 'Timestamp,Device ID,Sensor Type,Value,Unit,Quality\n';
    const csvData = filteredData
      .map(point => 
        `${new Date(point.timestamp).toISOString()},${point.deviceId},${point.sensorType},${point.value},${point.unit},${point.quality}`
      )
      .join('\n');
    
    const blob = new Blob([csvHeader + csvData], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sensor_data_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    toast({
      title: "Data Exported",
      description: `Exported ${filteredData.length} data points`,
    });
  }, [filteredData]);

  // Subscribe to real-time data sources
  useEffect(() => {
    if (!isRecording) return;

    // MQTT subscription for sensor data
    const unsubscribeMqtt = mqttClient.subscribe(
      'devices/+/sensors/+',
      (message) => {
        try {
          const data = JSON.parse(message.payload.toString());
          const point: SensorDataPoint = {
            timestamp: Date.now(),
            deviceId: data.deviceId || 'unknown',
            sensorType: data.type || 'generic',
            value: parseFloat(data.value) || 0,
            unit: data.unit || '',
            quality: data.quality || 'good',
          };
          addDataPoint(point);
        } catch (error) {
          console.error('Failed to parse MQTT message:', error);
        }
      }
    );

    // WebSocket subscription for device updates
    const unsubscribeWs = advancedWs.subscribe('sensor_data', (raw: unknown) => {
      const payload = (raw ?? {}) as Partial<SensorDataPoint>;
      const point: SensorDataPoint = {
        timestamp: payload.timestamp || Date.now(),
        deviceId: payload.deviceId || 'unknown',
        sensorType: payload.sensorType || 'generic',
        value: Number(payload.value) || 0,
        unit: payload.unit || '',
        quality: payload.quality || 'good',
      };
      addDataPoint(point);
    });

    // Simulate data generation for demo
    const simulateData = setInterval(() => {
      const deviceIds = ['esp32-001', 'esp32-002', 'esp32-003'];
      const sensorTypes = ['temperature', 'humidity', 'pressure', 'light'];
      
      const point: SensorDataPoint = {
        timestamp: Date.now(),
        deviceId: deviceIds[Math.floor(Math.random() * deviceIds.length)],
        sensorType: sensorTypes[Math.floor(Math.random() * sensorTypes.length)],
        value: Math.random() * 100,
        unit: '°C',
        quality: Math.random() > 0.1 ? 'good' : 'warning',
      };
      
      addDataPoint(point);
    }, 1000 / config.samplingRate);

    return () => {
      unsubscribeMqtt?.();
      unsubscribeWs?.();
      clearInterval(simulateData);
    };
  }, [isRecording, mqttClient, advancedWs, addDataPoint, config.samplingRate]);

  // Auto-cleanup old data
  useEffect(() => {
    const cleanup = setInterval(() => {
      const cutoffTime = Date.now() - (config.dataRetention * 60 * 1000);
      setDataPoints(prev => prev.filter(point => point.timestamp >= cutoffTime));
    }, 10000); // Clean up every 10 seconds

    return () => clearInterval(cleanup);
  }, [config.dataRetention]);

  const connectionStatus = {
    websocket: advancedWs.isConnected,
    mqtt: mqttClient.isConnected,
    device: realtimeDevice.isConnected,
  };

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Live Data Dashboard
              </CardTitle>
              <CardDescription>
                Real-time sensor data visualization and monitoring
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={toggleRecording}
                variant={isRecording ? "destructive" : "default"}
                size="sm"
              >
                {isRecording ? (
                  <><Pause className="h-4 w-4 mr-2" /> Stop</>
                ) : (
                  <><Play className="h-4 w-4 mr-2" /> Start</>
                )}
              </Button>
              <Button onClick={exportData} variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Wifi className="h-4 w-4" />
              <Badge variant={connectionStatus.websocket ? "default" : "secondary"}>
                WebSocket
              </Badge>
              <Badge variant={connectionStatus.mqtt ? "default" : "secondary"}>
                MQTT
              </Badge>
              <Badge variant={connectionStatus.device ? "default" : "secondary"}>
                Device
              </Badge>
            </div>
            <div className="text-sm text-muted-foreground">
              {filteredData.length} data points • {chartData.size} active sensors
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Dashboard */}
      <Tabs defaultValue="charts" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="charts">Charts</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
          <TabsTrigger value="devices">Devices</TabsTrigger>
        </TabsList>

        <TabsContent value="charts" className="space-y-4">
          {chartData.size > 0 ? (
            <div className="grid gap-4">
              {Array.from(chartData.entries()).map(([key, data]) => (
                <Card key={key}>
                  <CardHeader>
                    <CardTitle className="text-lg">
                      {key.replace('_', ' - ')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <DataStreamingChart
                      data={data}
                      height={300}
                      enableZoom={true}
                      enableBrush={true}
                      autoScale={config.enableAutoScale}
                    />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center h-64">
                <div className="text-center">
                  <Zap className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-lg font-medium">No Data Available</p>
                  <p className="text-muted-foreground">
                    Start recording to see real-time sensor data
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Dashboard Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4">
                <div className="space-y-2">
                  <Label>Update Interval: {config.updateInterval}ms</Label>
                  <Slider
                    value={[config.updateInterval]}
                    onValueChange={([value]) => 
                      setConfig(prev => ({ ...prev, updateInterval: value }))
                    }
                    min={100}
                    max={5000}
                    step={100}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Data Retention: {config.dataRetention} minutes</Label>
                  <Slider
                    value={[config.dataRetention]}
                    onValueChange={([value]) => 
                      setConfig(prev => ({ ...prev, dataRetention: value }))
                    }
                    min={1}
                    max={1440}
                    step={1}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Sampling Rate: {config.samplingRate} Hz</Label>
                  <Slider
                    value={[config.samplingRate]}
                    onValueChange={([value]) => 
                      setConfig(prev => ({ ...prev, samplingRate: value }))
                    }
                    min={0.1}
                    max={10}
                    step={0.1}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="auto-scale"
                    checked={config.enableAutoScale}
                    onCheckedChange={(checked) => 
                      setConfig(prev => ({ ...prev, enableAutoScale: checked }))
                    }
                  />
                  <Label htmlFor="auto-scale">Enable Auto Scale</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="alerts"
                    checked={config.enableAlerts}
                    onCheckedChange={(checked) => 
                      setConfig(prev => ({ ...prev, enableAlerts: checked }))
                    }
                  />
                  <Label htmlFor="alerts">Enable Alerts</Label>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Alert Thresholds
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {alertThresholds.map((threshold, index) => (
                  <div key={threshold.sensorType} className="grid gap-4 p-4 border rounded-lg">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium capitalize">{threshold.sensorType}</h4>
                      <Switch
                        checked={threshold.enabled}
                        onCheckedChange={(checked) => {
                          const newThresholds = [...alertThresholds];
                          newThresholds[index].enabled = checked;
                          setAlertThresholds(newThresholds);
                        }}
                      />
                    </div>
                    {threshold.enabled && (
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <Label>Min Value</Label>
                          <input
                            type="number"
                            className="w-full p-2 border rounded"
                            value={threshold.min || ''}
                            onChange={(e) => {
                              const newThresholds = [...alertThresholds];
                              newThresholds[index].min = parseFloat(e.target.value) || undefined;
                              setAlertThresholds(newThresholds);
                            }}
                          />
                        </div>
                        <div>
                          <Label>Max Value</Label>
                          <input
                            type="number"
                            className="w-full p-2 border rounded"
                            value={threshold.max || ''}
                            onChange={(e) => {
                              const newThresholds = [...alertThresholds];
                              newThresholds[index].max = parseFloat(e.target.value) || undefined;
                              setAlertThresholds(newThresholds);
                            }}
                          />
                        </div>
                        <div>
                          <Label>Severity</Label>
                          <Select
                            value={threshold.severity}
                            onValueChange={(value: 'warning' | 'critical') => {
                              const newThresholds = [...alertThresholds];
                              newThresholds[index].severity = value;
                              setAlertThresholds(newThresholds);
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="warning">Warning</SelectItem>
                              <SelectItem value="critical">Critical</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="devices" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Device Selection</CardTitle>
              <CardDescription>
                Select which devices to include in the dashboard
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  onClick={() => setSelectedDevices([])}
                  className="mb-4"
                >
                  Clear Selection
                </Button>
                {Array.from(new Set(dataPoints.map(p => p.deviceId))).map(deviceId => (
                  <div key={deviceId} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={deviceId}
                      checked={selectedDevices.includes(deviceId)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedDevices(prev => [...prev, deviceId]);
                        } else {
                          setSelectedDevices(prev => prev.filter(id => id !== deviceId));
                        }
                      }}
                    />
                    <Label htmlFor={deviceId}>{deviceId}</Label>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default LiveDataDashboard;
