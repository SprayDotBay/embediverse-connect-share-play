import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Upload, 
  Download, 
  Cpu, 
  Shield, 
  History, 
  Settings, 
  CheckCircle, 
  AlertTriangle,
  Wifi,
  Bluetooth,
  Zap,
  Code
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface FirmwareVersion {
  version: string;
  date: string;
  size: number;
  features: string[];
  compatibility: string[];
  status: 'stable' | 'beta' | 'alpha';
  changelog: string;
}

interface DeviceProfile {
  id: string;
  name: string;
  chip: 'ESP32' | 'ESP32-S2' | 'ESP32-S3' | 'ESP32-C3' | 'ESP32-C6';
  flashSize: number;
  psramSize?: number;
  features: string[];
  currentFirmware?: string;
  lastUpdate?: string;
}

interface BuildConfiguration {
  projectName: string;
  chip: string;
  features: string[];
  wifiEnabled: boolean;
  bluetoothEnabled: boolean;
  customCode: string;
  libraries: string[];
}

const FIRMWARE_VERSIONS: FirmwareVersion[] = [
  {
    version: '2.1.0',
    date: '2024-01-15',
    size: 1.2 * 1024 * 1024,
    features: ['WiFi Manager', 'OTA Updates', 'GPIO Control', 'MQTT Client', 'Web Interface'],
    compatibility: ['ESP32', 'ESP32-S3'],
    status: 'stable',
    changelog: 'Added advanced GPIO control, improved WiFi stability, bug fixes'
  },
  {
    version: '2.0.5',
    date: '2024-01-01',
    size: 1.1 * 1024 * 1024,
    features: ['WiFi Manager', 'OTA Updates', 'Basic GPIO', 'MQTT Client'],
    compatibility: ['ESP32', 'ESP32-S3', 'ESP32-C3'],
    status: 'stable',
    changelog: 'Performance improvements, security updates'
  },
  {
    version: '2.2.0-beta',
    date: '2024-01-20',
    size: 1.3 * 1024 * 1024,
    features: ['WiFi Manager', 'OTA Updates', 'GPIO Control', 'MQTT Client', 'Web Interface', 'BLE Support', 'AI Integration'],
    compatibility: ['ESP32', 'ESP32-S3'],
    status: 'beta',
    changelog: 'Added BLE support, AI-powered device management (BETA)'
  }
];

const ESP32_VARIANTS = [
  { chip: 'ESP32', name: 'ESP32 (Original)', features: ['WiFi', 'Bluetooth', 'Dual Core'] },
  { chip: 'ESP32-S2', name: 'ESP32-S2', features: ['WiFi', 'USB OTG', 'Security'] },
  { chip: 'ESP32-S3', name: 'ESP32-S3', features: ['WiFi', 'Bluetooth 5.0', 'AI Acceleration'] },
  { chip: 'ESP32-C3', name: 'ESP32-C3', features: ['WiFi', 'Bluetooth 5.0', 'RISC-V'] },
  { chip: 'ESP32-C6', name: 'ESP32-C6', features: ['WiFi 6', 'Bluetooth 5.0', '802.15.4'] }
];

export const AdvancedFirmwareManager: React.FC = () => {
  const [selectedDevice, setSelectedDevice] = useState<DeviceProfile | null>(null);
  const [devices, setDevices] = useState<DeviceProfile[]>([]);
  const [selectedFirmware, setSelectedFirmware] = useState<string>('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [buildConfig, setBuildConfig] = useState<BuildConfiguration>({
    projectName: 'MyESP32Project',
    chip: 'ESP32',
    features: ['wifi', 'ota'],
    wifiEnabled: true,
    bluetoothEnabled: false,
    customCode: '// Your custom code here\nvoid setup() {\n  Serial.begin(115200);\n}\n\nvoid loop() {\n  // Main loop\n}',
    libraries: ['WiFi', 'WebServer', 'ArduinoOTA']
  });
  const [buildInProgress, setBuildInProgress] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Initialize with mock devices
    const mockDevices: DeviceProfile[] = [
      {
        id: 'esp32-001',
        name: 'Living Room Sensor',
        chip: 'ESP32',
        flashSize: 4,
        features: ['WiFi', 'Bluetooth'],
        currentFirmware: '2.0.5',
        lastUpdate: '2024-01-01'
      },
      {
        id: 'esp32s3-002',
        name: 'Garden Controller',
        chip: 'ESP32-S3',
        flashSize: 8,
        psramSize: 2,
        features: ['WiFi', 'Bluetooth 5.0', 'Camera'],
        currentFirmware: '2.1.0',
        lastUpdate: '2024-01-15'
      }
    ];
    setDevices(mockDevices);
    setSelectedDevice(mockDevices[0]);
  }, []);

  const handleFirmwareUpload = async () => {
    if (!selectedDevice || !selectedFirmware) {
      toast({
        title: "Missing Selection",
        description: "Please select a device and firmware version",
        variant: "destructive"
      });
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    // Simulate firmware upload progress
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          setIsUploading(false);
          
          // Update device firmware version
          setDevices(prevDevices => prevDevices.map(device => 
            device.id === selectedDevice.id 
              ? { ...device, currentFirmware: selectedFirmware, lastUpdate: new Date().toISOString().split('T')[0] }
              : device
          ));
          
          toast({
            title: "Firmware Updated",
            description: `Successfully updated ${selectedDevice.name} to version ${selectedFirmware}`,
          });
          
          return 100;
        }
        return prev + Math.random() * 15 + 5;
      });
    }, 200);
  };

  const handleBatchUpdate = async () => {
    if (!selectedFirmware) {
      toast({
        title: "No Firmware Selected",
        description: "Please select a firmware version for batch update",
        variant: "destructive"
      });
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    // Simulate batch update
    const totalDevices = devices.length;
    let completedDevices = 0;

    const updateInterval = setInterval(() => {
      completedDevices++;
      setUploadProgress((completedDevices / totalDevices) * 100);

      if (completedDevices >= totalDevices) {
        clearInterval(updateInterval);
        setIsUploading(false);
        
        setDevices(prevDevices => prevDevices.map(device => ({
          ...device,
          currentFirmware: selectedFirmware,
          lastUpdate: new Date().toISOString().split('T')[0]
        })));
        
        toast({
          title: "Batch Update Complete",
          description: `Updated ${totalDevices} devices to version ${selectedFirmware}`,
        });
      }
    }, 1000);
  };

  const handleCustomBuild = async () => {
    setBuildInProgress(true);
    
    // Simulate build process
    setTimeout(() => {
      setBuildInProgress(false);
      toast({
        title: "Build Complete",
        description: `Custom firmware built for ${buildConfig.chip}`,
      });
    }, 3000);
  };

  const rollbackFirmware = (deviceId: string) => {
    const device = devices.find(d => d.id === deviceId);
    if (!device) return;

    // Find previous stable version
    const previousVersion = FIRMWARE_VERSIONS.find(v => 
      v.status === 'stable' && 
      v.version !== device.currentFirmware &&
      v.compatibility.includes(device.chip)
    );

    if (previousVersion) {
      setDevices(prevDevices => prevDevices.map(d => 
        d.id === deviceId 
          ? { ...d, currentFirmware: previousVersion.version, lastUpdate: new Date().toISOString().split('T')[0] }
          : d
      ));
      
      toast({
        title: "Firmware Rolled Back",
        description: `Rolled back ${device.name} to version ${previousVersion.version}`,
      });
    }
  };

  const selectedFirmwareInfo = FIRMWARE_VERSIONS.find(v => v.version === selectedFirmware);
  const compatibleFirmwares = selectedDevice 
    ? FIRMWARE_VERSIONS.filter(v => v.compatibility.includes(selectedDevice.chip))
    : [];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cpu className="w-5 h-5" />
            Advanced Firmware Manager
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="update" className="space-y-6">
            <TabsList>
              <TabsTrigger value="update">Firmware Update</TabsTrigger>
              <TabsTrigger value="build">Custom Build</TabsTrigger>
              <TabsTrigger value="manage">Device Management</TabsTrigger>
              <TabsTrigger value="history">Update History</TabsTrigger>
            </TabsList>

            <TabsContent value="update" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg">Device Selection</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Select Device</Label>
                      <Select 
                        value={selectedDevice?.id || ''} 
                        onValueChange={(value) => setSelectedDevice(devices.find(d => d.id === value) || null)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Choose a device" />
                        </SelectTrigger>
                        <SelectContent>
                          {devices.map(device => (
                            <SelectItem key={device.id} value={device.id}>
                              {device.name} ({device.chip})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {selectedDevice && (
                      <div className="space-y-3 p-4 bg-muted rounded-lg">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{selectedDevice.name}</span>
                          <Badge variant="outline">{selectedDevice.chip}</Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>Flash: {selectedDevice.flashSize}MB</div>
                          {selectedDevice.psramSize && <div>PSRAM: {selectedDevice.psramSize}MB</div>}
                          <div>Current: v{selectedDevice.currentFirmware}</div>
                          <div>Updated: {selectedDevice.lastUpdate}</div>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {selectedDevice.features.map(feature => (
                            <Badge key={feature} variant="secondary" className="text-xs">
                              {feature}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-4">
                    <CardTitle className="text-lg">Firmware Selection</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Available Versions</Label>
                      <Select value={selectedFirmware} onValueChange={setSelectedFirmware}>
                        <SelectTrigger>
                          <SelectValue placeholder="Choose firmware version" />
                        </SelectTrigger>
                        <SelectContent>
                          {compatibleFirmwares.map(firmware => (
                            <SelectItem key={firmware.version} value={firmware.version}>
                              v{firmware.version} ({firmware.status})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {selectedFirmwareInfo && (
                      <div className="space-y-3 p-4 bg-muted rounded-lg">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">v{selectedFirmwareInfo.version}</span>
                          <Badge 
                            variant={selectedFirmwareInfo.status === 'stable' ? 'default' : 
                                   selectedFirmwareInfo.status === 'beta' ? 'secondary' : 'destructive'}
                          >
                            {selectedFirmwareInfo.status}
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          <div>Released: {selectedFirmwareInfo.date}</div>
                          <div>Size: {(selectedFirmwareInfo.size / (1024 * 1024)).toFixed(1)}MB</div>
                        </div>
                        <div className="space-y-2">
                          <div className="text-sm font-medium">Features:</div>
                          <div className="flex flex-wrap gap-1">
                            {selectedFirmwareInfo.features.map(feature => (
                              <Badge key={feature} variant="outline" className="text-xs">
                                {feature}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {selectedFirmwareInfo.changelog}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {isUploading && (
                <Card>
                  <CardContent className="pt-6">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Uploading firmware...</span>
                        <span>{uploadProgress.toFixed(0)}%</span>
                      </div>
                      <Progress value={uploadProgress} />
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="flex gap-4">
                <Button 
                  onClick={handleFirmwareUpload}
                  disabled={!selectedDevice || !selectedFirmware || isUploading}
                  className="flex-1"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Update Selected Device
                </Button>
                <Button 
                  variant="outline"
                  onClick={handleBatchUpdate}
                  disabled={!selectedFirmware || isUploading}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Batch Update All
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="build" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Code className="w-5 h-5" />
                    Custom Firmware Builder
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <Label>Project Name</Label>
                        <Input 
                          value={buildConfig.projectName}
                          onChange={(e) => setBuildConfig(prev => ({ ...prev, projectName: e.target.value }))}
                        />
                      </div>
                      
                      <div>
                        <Label>Target Chip</Label>
                        <Select 
                          value={buildConfig.chip} 
                          onValueChange={(value) => setBuildConfig(prev => ({ ...prev, chip: value }))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {ESP32_VARIANTS.map(variant => (
                              <SelectItem key={variant.chip} value={variant.chip}>
                                {variant.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label>Features</Label>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              id="wifi"
                              checked={buildConfig.wifiEnabled}
                              onChange={(e) => setBuildConfig(prev => ({ ...prev, wifiEnabled: e.target.checked }))}
                            />
                            <Label htmlFor="wifi" className="flex items-center gap-1">
                              <Wifi className="w-4 h-4" />
                              WiFi
                            </Label>
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              id="bluetooth"
                              checked={buildConfig.bluetoothEnabled}
                              onChange={(e) => setBuildConfig(prev => ({ ...prev, bluetoothEnabled: e.target.checked }))}
                            />
                            <Label htmlFor="bluetooth" className="flex items-center gap-1">
                              <Bluetooth className="w-4 h-4" />
                              Bluetooth
                            </Label>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <Label>Custom Code</Label>
                        <Textarea
                          value={buildConfig.customCode}
                          onChange={(e) => setBuildConfig(prev => ({ ...prev, customCode: e.target.value }))}
                          rows={10}
                          className="font-mono text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  {buildInProgress ? (
                    <Alert>
                      <Settings className="h-4 w-4 animate-spin" />
                      <AlertDescription>
                        Building custom firmware... This may take a few minutes.
                      </AlertDescription>
                    </Alert>
                  ) : (
                    <Button onClick={handleCustomBuild} className="w-full">
                      <Zap className="w-4 h-4 mr-2" />
                      Build Custom Firmware
                    </Button>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="manage" className="space-y-6">
              <div className="grid gap-4">
                {devices.map(device => (
                  <Card key={device.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">{device.name}</h4>
                            <Badge variant="outline">{device.chip}</Badge>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            Current firmware: v{device.currentFirmware} • Last updated: {device.lastUpdate}
                          </div>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {device.features.map(feature => (
                              <Badge key={feature} variant="secondary" className="text-xs">
                                {feature}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => rollbackFirmware(device.id)}
                          >
                            <History className="w-4 h-4 mr-1" />
                            Rollback
                          </Button>
                          <Button variant="outline" size="sm">
                            <Shield className="w-4 h-4 mr-1" />
                            Backup
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="history" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Update History</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {devices.map(device => (
                      <div key={device.id} className="flex items-center gap-4 p-4 border rounded-lg">
                        <div className="flex-1">
                          <div className="font-medium">{device.name}</div>
                          <div className="text-sm text-muted-foreground">
                            Updated to v{device.currentFirmware} on {device.lastUpdate}
                          </div>
                        </div>
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};