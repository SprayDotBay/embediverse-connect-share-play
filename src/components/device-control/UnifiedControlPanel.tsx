import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Activity, 
  Cpu, 
  Thermometer, 
  Zap, 
  Wifi, 
  Bluetooth, 
  HardDrive,
  Gauge,
  Settings,
  AlertTriangle,
  CheckCircle,
  XCircle
} from 'lucide-react';
import { DeviceHealthMonitor } from './DeviceHealthMonitor';
import { GPIOControlMatrix } from './GPIOControlMatrix';
import { RealTimeDataVisualizer } from './RealTimeDataVisualizer';
import { CommunicationHub } from './CommunicationHub';
import { DeviceNetworkTopology } from './DeviceNetworkTopology';

export interface ConnectedDevice {
  id: string;
  name: string;
  type: 'esp32' | 'arduino' | 'raspberry-pi';
  status: 'connected' | 'disconnected' | 'error';
  connectionType: 'serial' | 'wifi' | 'bluetooth';
  ipAddress?: string;
  macAddress?: string;
  firmwareVersion?: string;
  lastSeen: Date;
  capabilities: string[];
  sensors: DeviceSensor[];
  actuators: DeviceActuator[];
  health: DeviceHealth;
}

export interface DeviceSensor {
  id: string;
  name: string;
  type: 'temperature' | 'humidity' | 'pressure' | 'light' | 'motion' | 'air-quality';
  value: number;
  unit: string;
  lastUpdate: Date;
  isActive: boolean;
}

export interface DeviceActuator {
  id: string;
  name: string;
  type: 'led' | 'relay' | 'servo' | 'motor' | 'buzzer';
  state: boolean | number;
  lastUpdate: Date;
  isControllable: boolean;
}

export interface DeviceHealth {
  cpuUsage: number;
  memoryUsage: number;
  temperature: number;
  uptime: number;
  wifiSignal?: number;
  batteryLevel?: number;
  freeHeap: number;
  alerts: HealthAlert[];
}

export interface HealthAlert {
  id: string;
  type: 'warning' | 'error' | 'info';
  message: string;
  timestamp: Date;
  resolved: boolean;
}

export const UnifiedControlPanel: React.FC = () => {
  const [selectedDevice, setSelectedDevice] = useState<string | null>(null);
  const [connectedDevices, setConnectedDevices] = useState<ConnectedDevice[]>([]);
  const [isScanning, setIsScanning] = useState(false);

  // Mock data for demonstration
  useEffect(() => {
    const mockDevices: ConnectedDevice[] = [
      {
        id: 'esp32-001',
        name: 'Living Room ESP32',
        type: 'esp32',
        status: 'connected',
        connectionType: 'wifi',
        ipAddress: '192.168.1.100',
        macAddress: 'AA:BB:CC:DD:EE:FF',
        firmwareVersion: '1.2.3',
        lastSeen: new Date(),
        capabilities: ['WiFi', 'Bluetooth', 'GPIO', 'ADC', 'PWM'],
        sensors: [
          {
            id: 'temp-01',
            name: 'Temperature',
            type: 'temperature',
            value: 23.5,
            unit: '°C',
            lastUpdate: new Date(),
            isActive: true
          },
          {
            id: 'hum-01',
            name: 'Humidity',
            type: 'humidity',
            value: 65.2,
            unit: '%',
            lastUpdate: new Date(),
            isActive: true
          }
        ],
        actuators: [
          {
            id: 'led-01',
            name: 'Status LED',
            type: 'led',
            state: true,
            lastUpdate: new Date(),
            isControllable: true
          }
        ],
        health: {
          cpuUsage: 45,
          memoryUsage: 62,
          temperature: 42,
          uptime: 86400,
          wifiSignal: -45,
          freeHeap: 180000,
          alerts: []
        }
      },
      {
        id: 'arduino-001',
        name: 'Sensor Node Arduino',
        type: 'arduino',
        status: 'connected',
        connectionType: 'serial',
        lastSeen: new Date(Date.now() - 30000),
        capabilities: ['GPIO', 'ADC', 'Serial'],
        sensors: [
          {
            id: 'light-01',
            name: 'Light Sensor',
            type: 'light',
            value: 750,
            unit: 'lux',
            lastUpdate: new Date(),
            isActive: true
          }
        ],
        actuators: [],
        health: {
          cpuUsage: 15,
          memoryUsage: 25,
          temperature: 35,
          uptime: 43200,
          freeHeap: 1500,
          alerts: [
            {
              id: 'alert-01',
              type: 'warning',
              message: 'Memory usage approaching limit',
              timestamp: new Date(),
              resolved: false
            }
          ]
        }
      }
    ];
    
    setConnectedDevices(mockDevices);
    if (mockDevices.length > 0) {
      setSelectedDevice(mockDevices[0].id);
    }
  }, []);

  const handleDeviceSelect = (deviceId: string) => {
    setSelectedDevice(deviceId);
  };

  const handleScanDevices = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      // In real implementation, this would discover new devices
    }, 3000);
  };

  const selectedDeviceData = connectedDevices.find(d => d.id === selectedDevice);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'text-green-500';
      case 'disconnected': return 'text-yellow-500';
      case 'error': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected': return <CheckCircle className="h-4 w-4" />;
      case 'disconnected': return <AlertTriangle className="h-4 w-4" />;
      case 'error': return <XCircle className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Device Control Center
          </CardTitle>
          <Button 
            onClick={handleScanDevices} 
            disabled={isScanning}
            size="sm"
          >
            {isScanning ? 'Scanning...' : 'Scan Devices'}
          </Button>
        </div>
        
        {/* Device Selection Bar */}
        <div className="flex gap-2 flex-wrap">
          {connectedDevices.map((device) => (
            <Badge
              key={device.id}
              variant={selectedDevice === device.id ? "default" : "outline"}
              className={`cursor-pointer flex items-center gap-1 ${getStatusColor(device.status)}`}
              onClick={() => handleDeviceSelect(device.id)}
            >
              {getStatusIcon(device.status)}
              {device.name}
            </Badge>
          ))}
        </div>
      </CardHeader>

      <CardContent className="flex-1 overflow-hidden">
        {selectedDeviceData ? (
          <Tabs defaultValue="overview" className="h-full">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="gpio">GPIO</TabsTrigger>
              <TabsTrigger value="sensors">Sensors</TabsTrigger>
              <TabsTrigger value="communication">Comms</TabsTrigger>
              <TabsTrigger value="health">Health</TabsTrigger>
              <TabsTrigger value="network">Network</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="h-full mt-4">
              <div className="grid grid-cols-2 gap-4 h-full">
                {/* Device Info */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Device Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Type:</span>
                      <span className="text-sm font-medium">{selectedDeviceData.type.toUpperCase()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Connection:</span>
                      <span className="text-sm font-medium">{selectedDeviceData.connectionType}</span>
                    </div>
                    {selectedDeviceData.ipAddress && (
                      <div className="flex justify-between">
                        <span className="text-sm text-muted-foreground">IP:</span>
                        <span className="text-sm font-mono">{selectedDeviceData.ipAddress}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Uptime:</span>
                      <span className="text-sm font-medium">
                        {Math.floor(selectedDeviceData.health.uptime / 3600)}h {Math.floor((selectedDeviceData.health.uptime % 3600) / 60)}m
                      </span>
                    </div>
                  </CardContent>
                </Card>

                {/* Quick Stats */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">System Resources</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>CPU Usage</span>
                        <span>{selectedDeviceData.health.cpuUsage}%</span>
                      </div>
                      <Progress value={selectedDeviceData.health.cpuUsage} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Memory Usage</span>
                        <span>{selectedDeviceData.health.memoryUsage}%</span>
                      </div>
                      <Progress value={selectedDeviceData.health.memoryUsage} className="h-2" />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Temperature:</span>
                      <span className="text-sm font-medium flex items-center gap-1">
                        <Thermometer className="h-3 w-3" />
                        {selectedDeviceData.health.temperature}°C
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="gpio" className="h-full mt-4">
              <GPIOControlMatrix device={selectedDeviceData} />
            </TabsContent>

            <TabsContent value="sensors" className="h-full mt-4">
              <RealTimeDataVisualizer device={selectedDeviceData} />
            </TabsContent>

            <TabsContent value="communication" className="h-full mt-4">
              <CommunicationHub device={selectedDeviceData} />
            </TabsContent>

            <TabsContent value="health" className="h-full mt-4">
              <DeviceHealthMonitor device={selectedDeviceData} />
            </TabsContent>

            <TabsContent value="network" className="h-full mt-4">
              <DeviceNetworkTopology devices={connectedDevices} selectedDevice={selectedDeviceData} />
            </TabsContent>
          </Tabs>
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <Activity className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No Device Selected</h3>
              <p className="text-muted-foreground">
                Connect a device or select from the list above to start monitoring
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};