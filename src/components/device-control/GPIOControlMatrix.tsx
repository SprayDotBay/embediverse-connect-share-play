import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Zap, 
  Settings, 
  Download, 
  Upload, 
  AlertTriangle, 
  CheckCircle, 
  Activity,
  Lightbulb,
  RotateCcw,
  Volume2
} from 'lucide-react';
import { ConnectedDevice } from './UnifiedControlPanel';

interface GPIOPin {
  pin: number;
  name: string;
  mode: 'input' | 'output' | 'pwm' | 'analog';
  value: number | boolean;
  isActive: boolean;
  capabilities: string[];
  lastUpdate: Date;
}

interface GPIOControlMatrixProps {
  device: ConnectedDevice;
}

export const GPIOControlMatrix: React.FC<GPIOControlMatrixProps> = ({ device }) => {
  const [gpioPins, setGpioPins] = useState<GPIOPin[]>([]);
  const [isConfigMode, setIsConfigMode] = useState(false);
  const [selectedPin, setSelectedPin] = useState<number | null>(null);

  // Initialize GPIO pins for ESP32 (example configuration)
  useEffect(() => {
    const esp32Pins: GPIOPin[] = [
      { pin: 2, name: 'Built-in LED', mode: 'output', value: false, isActive: true, capabilities: ['digital'], lastUpdate: new Date() },
      { pin: 4, name: 'Relay Control', mode: 'output', value: false, isActive: true, capabilities: ['digital'], lastUpdate: new Date() },
      { pin: 5, name: 'PWM Output', mode: 'pwm', value: 0, isActive: true, capabilities: ['digital', 'pwm'], lastUpdate: new Date() },
      { pin: 18, name: 'Servo Motor', mode: 'pwm', value: 90, isActive: true, capabilities: ['digital', 'pwm'], lastUpdate: new Date() },
      { pin: 19, name: 'Button Input', mode: 'input', value: false, isActive: true, capabilities: ['digital'], lastUpdate: new Date() },
      { pin: 21, name: 'SDA (I2C)', mode: 'input', value: true, isActive: false, capabilities: ['digital', 'i2c'], lastUpdate: new Date() },
      { pin: 22, name: 'SCL (I2C)', mode: 'input', value: true, isActive: false, capabilities: ['digital', 'i2c'], lastUpdate: new Date() },
      { pin: 32, name: 'Analog Sensor', mode: 'analog', value: 512, isActive: true, capabilities: ['analog'], lastUpdate: new Date() },
      { pin: 33, name: 'Temperature', mode: 'analog', value: 1024, isActive: true, capabilities: ['analog'], lastUpdate: new Date() },
      { pin: 25, name: 'DAC Output', mode: 'output', value: 128, isActive: true, capabilities: ['digital', 'dac'], lastUpdate: new Date() },
    ];
    setGpioPins(esp32Pins);
  }, [device]);

  const handlePinToggle = (pin: number) => {
    setGpioPins(prev => prev.map(p => 
      p.pin === pin && p.mode === 'output'
        ? { ...p, value: !p.value, lastUpdate: new Date() }
        : p
    ));
    
    // Send command to device (mock implementation)
    console.log(`Setting GPIO ${pin} to ${!gpioPins.find(p => p.pin === pin)?.value}`);
  };

  const handlePWMChange = (pin: number, value: number[]) => {
    setGpioPins(prev => prev.map(p => 
      p.pin === pin && (p.mode === 'pwm' || p.mode === 'output')
        ? { ...p, value: value[0], lastUpdate: new Date() }
        : p
    ));
    
    // Send PWM command to device (mock implementation)
    console.log(`Setting PWM on GPIO ${pin} to ${value[0]}`);
  };

  const handlePinModeChange = (pin: number, mode: 'input' | 'output' | 'pwm' | 'analog') => {
    setGpioPins(prev => prev.map(p => 
      p.pin === pin
        ? { ...p, mode, lastUpdate: new Date() }
        : p
    ));
  };

  const handlePinNameChange = (pin: number, name: string) => {
    setGpioPins(prev => prev.map(p => 
      p.pin === pin
        ? { ...p, name, lastUpdate: new Date() }
        : p
    ));
  };

  const exportGPIOConfig = () => {
    const config = {
      device: device.name,
      timestamp: new Date().toISOString(),
      pins: gpioPins.map(pin => ({
        pin: pin.pin,
        name: pin.name,
        mode: pin.mode,
        value: pin.value,
        isActive: pin.isActive
      }))
    };
    
    const dataStr = JSON.stringify(config, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${device.name}_gpio_config.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const getPinIcon = (pin: GPIOPin) => {
    if (pin.name.toLowerCase().includes('led')) return <Lightbulb className="h-4 w-4" />;
    if (pin.name.toLowerCase().includes('servo') || pin.name.toLowerCase().includes('motor')) return <RotateCcw className="h-4 w-4" />;
    if (pin.name.toLowerCase().includes('buzzer') || pin.name.toLowerCase().includes('speaker')) return <Volume2 className="h-4 w-4" />;
    if (pin.mode === 'input') return <Download className="h-4 w-4" />;
    if (pin.mode === 'output' || pin.mode === 'pwm') return <Upload className="h-4 w-4" />;
    return <Activity className="h-4 w-4" />;
  };

  const getPinStatusColor = (pin: GPIOPin) => {
    if (!pin.isActive) return 'text-gray-400';
    if (pin.mode === 'input') return 'text-blue-500';
    if (pin.mode === 'output' && pin.value) return 'text-green-500';
    if (pin.mode === 'output' && !pin.value) return 'text-red-500';
    if (pin.mode === 'pwm') return 'text-purple-500';
    if (pin.mode === 'analog') return 'text-orange-500';
    return 'text-gray-500';
  };

  return (
    <div className="space-y-4 h-full flex flex-col">
      {/* Controls */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm flex items-center gap-2">
              <Zap className="h-4 w-4" />
              GPIO Control Matrix
            </CardTitle>
            <div className="flex gap-2">
              <Button
                onClick={() => setIsConfigMode(!isConfigMode)}
                size="sm"
                variant="outline"
              >
                <Settings className="h-4 w-4 mr-1" />
                {isConfigMode ? 'Control' : 'Configure'}
              </Button>
              <Button onClick={exportGPIOConfig} size="sm" variant="outline">
                <Download className="h-4 w-4 mr-1" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Tabs defaultValue="matrix" className="flex-1">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="matrix">Pin Matrix</TabsTrigger>
          <TabsTrigger value="waveform">Waveforms</TabsTrigger>
          <TabsTrigger value="logic">Logic Analyzer</TabsTrigger>
        </TabsList>

        <TabsContent value="matrix" className="flex-1 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 h-full overflow-auto">
            {gpioPins.filter(pin => pin.isActive).map((pin) => (
              <Card key={pin.pin} className={`border-2 transition-colors ${selectedPin === pin.pin ? 'border-primary' : ''}`}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`p-1 rounded ${getPinStatusColor(pin)}`}>
                        {getPinIcon(pin)}
                      </div>
                      <div>
                        <div className="font-medium text-sm">GPIO {pin.pin}</div>
                        {isConfigMode ? (
                          <Input
                            value={pin.name}
                            onChange={(e) => handlePinNameChange(pin.pin, e.target.value)}
                            className="h-6 text-xs"
                          />
                        ) : (
                          <div className="text-xs text-muted-foreground">{pin.name}</div>
                        )}
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {pin.mode.toUpperCase()}
                    </Badge>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-3">
                  {isConfigMode ? (
                    <div className="space-y-2">
                      <Label className="text-xs">Mode</Label>
                      <select
                        value={pin.mode}
                        onChange={(e) => handlePinModeChange(pin.pin, e.target.value as any)}
                        className="w-full text-xs p-1 border rounded"
                      >
                        <option value="input">Input</option>
                        <option value="output">Output</option>
                        <option value="pwm">PWM</option>
                        <option value="analog">Analog</option>
                      </select>
                    </div>
                  ) : (
                    <>
                      {pin.mode === 'output' && (
                        <div className="flex items-center justify-between">
                          <Label className="text-xs">State</Label>
                          <Switch
                            checked={Boolean(pin.value)}
                            onCheckedChange={() => handlePinToggle(pin.pin)}
                          />
                        </div>
                      )}
                      
                      {pin.mode === 'pwm' && (
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <Label className="text-xs">PWM Value</Label>
                            <span className="text-xs font-mono">{pin.value}</span>
                          </div>
                          <Slider
                            value={[Number(pin.value)]}
                            onValueChange={(value) => handlePWMChange(pin.pin, value)}
                            max={pin.pin === 18 ? 180 : 255} // Servo range vs PWM range
                            step={1}
                            className="w-full"
                          />
                        </div>
                      )}
                      
                      {pin.mode === 'input' && (
                        <div className="flex items-center justify-between">
                          <Label className="text-xs">Value</Label>
                          <div className="flex items-center gap-1">
                            {Boolean(pin.value) ? (
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            ) : (
                              <AlertTriangle className="h-4 w-4 text-red-500" />
                            )}
                            <span className="text-xs font-mono">
                              {Boolean(pin.value) ? 'HIGH' : 'LOW'}
                            </span>
                          </div>
                        </div>
                      )}
                      
                      {pin.mode === 'analog' && (
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <Label className="text-xs">ADC Value</Label>
                            <span className="text-xs font-mono">{pin.value}/4095</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full transition-all"
                              style={{ width: `${(Number(pin.value) / 4095) * 100}%` }}
                            />
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Voltage: {((Number(pin.value) / 4095) * 3.3).toFixed(2)}V
                          </div>
                        </div>
                      )}
                    </>
                  )}
                  
                  <div className="text-xs text-muted-foreground">
                    Updated: {pin.lastUpdate.toLocaleTimeString()}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="waveform" className="flex-1 mt-4">
          <Card className="h-full">
            <CardContent className="h-full flex items-center justify-center">
              <div className="text-center">
                <Activity className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Waveform Viewer</h3>
                <p className="text-muted-foreground">
                  Real-time signal visualization for PWM and analog pins
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="logic" className="flex-1 mt-4">
          <Card className="h-full">
            <CardContent className="h-full flex items-center justify-center">
              <div className="text-center">
                <Zap className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">Logic Analyzer</h3>
                <p className="text-muted-foreground">
                  Multi-channel digital signal analysis and timing diagrams
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};