import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { QrCodeIcon, Wifi, Bluetooth, Network, Search, Plus, Settings } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useDeviceStore } from '@/stores/deviceStore';
import { DeviceInfo } from '@/stores/deviceStore';

export interface DiscoveredDevice extends DeviceInfo {
  discoveryMethod: 'mdns' | 'ble' | 'manual' | 'qr';
  capabilities: string[];
  firmwareInfo?: {
    version: string;
    buildDate: string;
    features: string[];
  };
  networkInfo?: {
    macAddress: string;
    signalStrength: number;
    channel: number;
  };
}

export interface DiscoveryOptions {
  enableMdns: boolean;
  enableBle: boolean;
  scanDuration: number;
  networkRange: string;
  autoConnect: boolean;
}

const DeviceDiscovery: React.FC = () => {
  const [isScanning, setIsScanning] = useState(false);
  const [discoveredDevices, setDiscoveredDevices] = useState<DiscoveredDevice[]>([]);
  const [scanProgress, setScanProgress] = useState(0);
  const [qrCode, setQrCode] = useState('');
  const [manualIp, setManualIp] = useState('');
  
  const [options, setOptions] = useState<DiscoveryOptions>({
    enableMdns: true,
    enableBle: true,
    scanDuration: 10,
    networkRange: '192.168.1.1-254',
    autoConnect: false,
  });

  const { addDevice, devices } = useDeviceStore();

  // mDNS Discovery Simulation
  const scanMdns = useCallback(async (onProgress: (progress: number) => void) => {
    const mockDevices: DiscoveredDevice[] = [
      {
        id: 'esp32-living-room',
        name: 'Living Room ESP32',
        type: 'network',
        status: 'disconnected',
        lastSeen: new Date(),
        ipAddress: '192.168.1.101',
        data: {},
        discoveryMethod: 'mdns',
        capabilities: ['wifi', 'gpio', 'sensors', 'ota'],
        firmwareInfo: {
          version: '2.1.0',
          buildDate: '2024-01-15',
          features: ['WebServer', 'MQTT', 'OTA', 'Sensors'],
        },
        networkInfo: {
          macAddress: 'AA:BB:CC:DD:EE:01',
          signalStrength: -45,
          channel: 6,
        },
      },
      {
        id: 'esp32-garage',
        name: 'Garage Controller',
        type: 'network',
        status: 'disconnected',
        lastSeen: new Date(Date.now() - 300000),
        ipAddress: '192.168.1.102',
        data: {},
        discoveryMethod: 'mdns',
        capabilities: ['wifi', 'gpio', 'relay'],
        firmwareInfo: {
          version: '1.8.5',
          buildDate: '2023-12-20',
          features: ['WebServer', 'GPIO'],
        },
        networkInfo: {
          macAddress: 'AA:BB:CC:DD:EE:02',
          signalStrength: -62,
          channel: 11,
        },
      },
    ];

    for (let i = 0; i <= 100; i += 10) {
      await new Promise(resolve => setTimeout(resolve, 100));
      onProgress(i);
      if (i === 50) {
        setDiscoveredDevices(prev => [...prev, mockDevices[0]]);
      }
      if (i === 80) {
        setDiscoveredDevices(prev => [...prev, mockDevices[1]]);
      }
    }
  }, []);

  // BLE Discovery Simulation
  const scanBle = useCallback(async (onProgress: (progress: number) => void) => {
    if (!navigator.bluetooth) {
      toast({
        title: "Bluetooth Not Supported",
        description: "Web Bluetooth is not supported in this browser",
        variant: "destructive",
      });
      return;
    }

    try {
      const device = await navigator.bluetooth.requestDevice({
        filters: [
          { services: ['12345678-1234-1234-1234-123456789abc'] },
          { namePrefix: 'ESP32' },
        ],
        optionalServices: ['battery_service'],
      });

      const mockBleDevice: DiscoveredDevice = {
        id: device.id,
        name: device.name || 'Unknown BLE Device',
        type: 'ble',
        status: 'disconnected',
        lastSeen: new Date(),
        discoveryMethod: 'ble',
        capabilities: ['ble', 'sensors'],
        data: {
          bluetoothId: device.id,
        },
      };

      setDiscoveredDevices(prev => [...prev, mockBleDevice]);
      onProgress(100);
    } catch (error) {
      console.error('BLE scan failed:', error);
    }
  }, []);

  // Start discovery scan
  const startScan = useCallback(async () => {
    setIsScanning(true);
    setScanProgress(0);
    setDiscoveredDevices([]);

    try {
      const promises: Promise<void>[] = [];

      if (options.enableMdns) {
        promises.push(scanMdns((progress) => setScanProgress(prev => Math.max(prev, progress * 0.7))));
      }

      if (options.enableBle) {
        promises.push(scanBle((progress) => setScanProgress(prev => Math.max(prev, 70 + progress * 0.3))));
      }

      await Promise.all(promises);
      setScanProgress(100);

      toast({
        title: "Scan Complete",
        description: `Found ${discoveredDevices.length} devices`,
      });
    } catch (error) {
      toast({
        title: "Scan Failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setIsScanning(false);
    }
  }, [options, scanMdns, scanBle, discoveredDevices.length]);

  // Add device from discovery
  const addDiscoveredDevice = useCallback(async (discoveredDevice: DiscoveredDevice) => {
    // Check if device already exists
    const existingDevice = devices.find(d => d.id === discoveredDevice.id);
    if (existingDevice) {
      toast({
        title: "Device Already Added",
        description: `${discoveredDevice.name} is already in your device list`,
        variant: "destructive",
      });
      return;
    }

    // Add device to store
    addDevice({
      id: discoveredDevice.id,
      name: discoveredDevice.name,
      type: discoveredDevice.type,
      status: discoveredDevice.status,
      lastSeen: discoveredDevice.lastSeen,
      ipAddress: discoveredDevice.ipAddress,
      data: {
        ...discoveredDevice.data,
        discoveryMethod: discoveredDevice.discoveryMethod,
        capabilities: discoveredDevice.capabilities,
        firmwareInfo: discoveredDevice.firmwareInfo,
        networkInfo: discoveredDevice.networkInfo,
      },
    });

    toast({
      title: "Device Added",
      description: `${discoveredDevice.name} has been added to your devices`,
    });

    // Auto-connect if enabled
    if (options.autoConnect) {
      // TODO: Implement auto-connection logic
    }
  }, [devices, addDevice, options.autoConnect]);

  // Manual device addition
  const addManualDevice = useCallback(() => {
    if (!manualIp) {
      toast({
        title: "Invalid IP",
        description: "Please enter a valid IP address",
        variant: "destructive",
      });
      return;
    }

    const manualDevice: DiscoveredDevice = {
      id: `manual-${manualIp.replace(/\./g, '-')}`,
      name: `ESP32 (${manualIp})`,
      type: 'network',
      status: 'disconnected',
      lastSeen: new Date(),
      ipAddress: manualIp,
      data: {},
      discoveryMethod: 'manual',
      capabilities: ['wifi'],
    };

    addDiscoveredDevice(manualDevice);
    setManualIp('');
  }, [manualIp, addDiscoveredDevice]);

  // QR Code processing
  const processQrCode = useCallback(() => {
    try {
      const qrData = JSON.parse(qrCode);
      
      if (qrData.type === 'esp32_device' && qrData.id && qrData.name) {
        const qrDevice: DiscoveredDevice = {
          id: qrData.id,
          name: qrData.name,
          type: 'network',
          status: 'disconnected',
          lastSeen: new Date(),
          ipAddress: qrData.ip,
          data: {},
          discoveryMethod: 'qr',
          capabilities: qrData.capabilities || ['wifi'],
          firmwareInfo: qrData.firmware,
        };

        addDiscoveredDevice(qrDevice);
        setQrCode('');
      } else {
        throw new Error('Invalid QR code format');
      }
    } catch (error) {
      toast({
        title: "Invalid QR Code",
        description: "The QR code format is not recognized",
        variant: "destructive",
      });
    }
  }, [qrCode, addDiscoveredDevice]);

  // Get capability icon
  const getCapabilityIcon = (capability: string) => {
    switch (capability) {
      case 'wifi': return <Wifi className="h-4 w-4" />;
      case 'ble': case 'bluetooth': return <Bluetooth className="h-4 w-4" />;
      case 'ethernet': return <Network className="h-4 w-4" />;
      default: return <Settings className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Discovery Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Device Discovery
          </CardTitle>
          <CardDescription>
            Automatically discover ESP32 devices on your network
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Button 
                onClick={startScan} 
                disabled={isScanning}
                className="flex items-center gap-2"
              >
                <Search className="h-4 w-4" />
                {isScanning ? 'Scanning...' : 'Start Scan'}
              </Button>
              
              {isScanning && (
                <div className="flex-1 max-w-md">
                  <Progress value={scanProgress} />
                  <p className="text-sm text-muted-foreground mt-1">
                    Scanning network... {scanProgress}%
                  </p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={options.enableMdns}
                  onChange={(e) => setOptions(prev => ({ ...prev, enableMdns: e.target.checked }))}
                />
                <span>mDNS Discovery</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={options.enableBle}
                  onChange={(e) => setOptions(prev => ({ ...prev, enableBle: e.target.checked }))}
                />
                <span>Bluetooth LE</span>
              </label>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={options.autoConnect}
                  onChange={(e) => setOptions(prev => ({ ...prev, autoConnect: e.target.checked }))}
                />
                <span>Auto Connect</span>
              </label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Manual Addition Methods */}
      <Tabs defaultValue="discovered" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="discovered">Discovered</TabsTrigger>
          <TabsTrigger value="manual">Manual</TabsTrigger>
          <TabsTrigger value="qr">QR Code</TabsTrigger>
        </TabsList>

        <TabsContent value="discovered" className="space-y-4">
          {discoveredDevices.length > 0 ? (
            <div className="grid gap-4">
              {discoveredDevices.map((device) => (
                <Card key={device.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium">{device.name}</h3>
                          <Badge variant="outline">
                            {device.discoveryMethod.toUpperCase()}
                          </Badge>
                        </div>
                        
                        <div className="text-sm text-muted-foreground">
                          {device.ipAddress && <div>IP: {device.ipAddress}</div>}
                          {device.networkInfo && (
                            <div>Signal: {device.networkInfo.signalStrength} dBm</div>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          {device.capabilities.map((capability) => (
                            <Badge key={capability} variant="secondary" className="text-xs">
                              {getCapabilityIcon(capability)}
                              <span className="ml-1">{capability}</span>
                            </Badge>
                          ))}
                        </div>

                        {device.firmwareInfo && (
                          <div className="text-xs text-muted-foreground">
                            Firmware: v{device.firmwareInfo.version} ({device.firmwareInfo.buildDate})
                          </div>
                        )}
                      </div>

                      <Button 
                        onClick={() => addDiscoveredDevice(device)}
                        size="sm"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Device
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center h-32">
                <p className="text-muted-foreground">No devices discovered. Start a scan to find devices.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="manual" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Manual Device Addition</CardTitle>
              <CardDescription>
                Add a device by entering its IP address directly
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <div className="flex-1">
                  <Label htmlFor="manual-ip">IP Address</Label>
                  <Input
                    id="manual-ip"
                    placeholder="192.168.1.100"
                    value={manualIp}
                    onChange={(e) => setManualIp(e.target.value)}
                  />
                </div>
                <div className="flex items-end">
                  <Button onClick={addManualDevice}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Device
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="qr" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <QrCodeIcon className="h-5 w-5" />
                QR Code Pairing
              </CardTitle>
              <CardDescription>
                Scan or paste a device QR code to add it instantly
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="qr-code">QR Code Data</Label>
                <textarea
                  id="qr-code"
                  className="w-full h-32 p-3 border rounded-md"
                  placeholder='{"type":"esp32_device","id":"esp32-001","name":"Kitchen Sensor","ip":"192.168.1.100","capabilities":["wifi","sensors"]}'
                  value={qrCode}
                  onChange={(e) => setQrCode(e.target.value)}
                />
              </div>
              <Button onClick={processQrCode} disabled={!qrCode}>
                <QrCodeIcon className="h-4 w-4 mr-2" />
                Add from QR Code
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DeviceDiscovery;