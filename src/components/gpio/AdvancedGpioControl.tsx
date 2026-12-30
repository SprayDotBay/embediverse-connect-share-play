import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Activity, Zap, Settings, Save, Download, Upload } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface AdvancedGpioPin {
  pin: number;
  name: string;
  mode: 'input' | 'output' | 'pwm' | 'analog';
  value: number;
  frequency?: number;
  dutyCycle?: number;
  analogRange?: { min: number; max: number };
  calibration?: { offset: number; scale: number };
  logicOperations?: string[];
  isActive: boolean;
  waveform?: number[];
}

interface GpioPreset {
  name: string;
  description: string;
  pins: Partial<AdvancedGpioPin>[];
}

const defaultPresets: GpioPreset[] = [
  {
    name: 'LED Controller',
    description: '4-channel LED controller with PWM',
    pins: [
      { pin: 16, name: 'LED1', mode: 'pwm', frequency: 1000, dutyCycle: 50 },
      { pin: 17, name: 'LED2', mode: 'pwm', frequency: 1000, dutyCycle: 50 },
      { pin: 18, name: 'LED3', mode: 'pwm', frequency: 1000, dutyCycle: 50 },
      { pin: 19, name: 'LED4', mode: 'pwm', frequency: 1000, dutyCycle: 50 },
    ]
  },
  {
    name: 'Sensor Array',
    description: 'Multi-sensor input configuration',
    pins: [
      { pin: 32, name: 'Temperature', mode: 'analog', analogRange: { min: 0, max: 100 } },
      { pin: 33, name: 'Humidity', mode: 'analog', analogRange: { min: 0, max: 100 } },
      { pin: 34, name: 'Light', mode: 'analog', analogRange: { min: 0, max: 1024 } },
      { pin: 35, name: 'Motion', mode: 'input' },
    ]
  },
  {
    name: 'Motor Control',
    description: 'Servo and stepper motor control',
    pins: [
      { pin: 12, name: 'Servo1', mode: 'pwm', frequency: 50, dutyCycle: 7.5 },
      { pin: 13, name: 'Servo2', mode: 'pwm', frequency: 50, dutyCycle: 7.5 },
      { pin: 14, name: 'StepperStep', mode: 'output' },
      { pin: 27, name: 'StepperDir', mode: 'output' },
    ]
  }
];

export const AdvancedGpioControl: React.FC = () => {
  const [pins, setPins] = useState<AdvancedGpioPin[]>([]);
  const [selectedPreset, setSelectedPreset] = useState<string>('');
  const [customPresets, setCustomPresets] = useState<GpioPreset[]>([]);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Initialize with default GPIO configuration
    const initialPins: AdvancedGpioPin[] = Array.from({ length: 40 }, (_, i) => ({
      pin: i,
      name: `GPIO ${i}`,
      mode: 'input',
      value: 0,
      frequency: 1000,
      dutyCycle: 50,
      analogRange: { min: 0, max: 4095 },
      calibration: { offset: 0, scale: 1 },
      logicOperations: [],
      isActive: false,
      waveform: []
    }));
    
    setPins(initialPins);
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isMonitoring) {
      interval = setInterval(() => {
        setPins(prev => prev.map(pin => {
          if (pin.isActive && pin.mode === 'analog') {
            const newValue = Math.random() * (pin.analogRange?.max || 4095);
            const calibratedValue = (newValue + (pin.calibration?.offset || 0)) * (pin.calibration?.scale || 1);
            
            return {
              ...pin,
              value: calibratedValue,
              waveform: [...(pin.waveform || []).slice(-99), calibratedValue]
            };
          }
          return pin;
        }));
      }, 100);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isMonitoring]);

  const updatePin = (pinNumber: number, updates: Partial<AdvancedGpioPin>) => {
    setPins(prev => prev.map(pin => 
      pin.pin === pinNumber ? { ...pin, ...updates } : pin
    ));
  };

  const togglePinActive = (pinNumber: number) => {
    updatePin(pinNumber, { isActive: !pins.find(p => p.pin === pinNumber)?.isActive });
  };

  const applyPreset = (preset: GpioPreset) => {
    setPins(prev => prev.map(pin => {
      const presetPin = preset.pins.find(p => p.pin === pin.pin);
      return presetPin ? { ...pin, ...presetPin, isActive: true } : { ...pin, isActive: false };
    }));
    
    toast({
      title: "Preset Applied",
      description: `Applied ${preset.name} configuration`,
    });
  };

  const saveCustomPreset = () => {
    const activePins = pins.filter(pin => pin.isActive);
    if (activePins.length === 0) {
      toast({
        title: "No Active Pins",
        description: "Enable some pins before saving a preset",
        variant: "destructive"
      });
      return;
    }

    const presetName = prompt("Enter preset name:");
    if (!presetName) return;

    const newPreset: GpioPreset = {
      name: presetName,
      description: `Custom preset with ${activePins.length} pins`,
      pins: activePins.map(pin => ({
        pin: pin.pin,
        name: pin.name,
        mode: pin.mode,
        frequency: pin.frequency,
        dutyCycle: pin.dutyCycle,
        analogRange: pin.analogRange,
        calibration: pin.calibration
      }))
    };

    setCustomPresets(prev => [...prev, newPreset]);
    toast({
      title: "Preset Saved",
      description: `Saved preset: ${presetName}`,
    });
  };

  const exportConfiguration = () => {
    const config = {
      pins: pins.filter(pin => pin.isActive),
      presets: customPresets,
      timestamp: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'gpio_configuration.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const importConfiguration = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const config = JSON.parse(e.target?.result as string);
        if (config.pins) {
          setPins(prev => prev.map(pin => {
            const importedPin = config.pins.find((p: Partial<AdvancedGpioPin>) => p.pin === pin.pin);
            return importedPin ? { ...pin, ...importedPin, isActive: true } : { ...pin, isActive: false };
          }));
        }
        if (config.presets) {
          setCustomPresets(config.presets);
        }
        toast({
          title: "Configuration Imported",
          description: "GPIO configuration loaded successfully",
        });
      } catch (error) {
        toast({
          title: "Import Failed",
          description: "Invalid configuration file",
          variant: "destructive"
        });
      }
    };
    reader.readAsText(file);
  };

  const activePins = pins.filter(pin => pin.isActive);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5" />
            Advanced GPIO Control
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <Select value={selectedPreset} onValueChange={setSelectedPreset}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="Select a preset" />
              </SelectTrigger>
              <SelectContent>
                {defaultPresets.map(preset => (
                  <SelectItem key={preset.name} value={preset.name}>
                    {preset.name}
                  </SelectItem>
                ))}
                {customPresets.map(preset => (
                  <SelectItem key={preset.name} value={preset.name}>
                    {preset.name} (Custom)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Button 
              variant="outline" 
              onClick={() => {
                const preset = [...defaultPresets, ...customPresets].find(p => p.name === selectedPreset);
                if (preset) applyPreset(preset);
              }}
              disabled={!selectedPreset}
            >
              Apply Preset
            </Button>
            
            <Button variant="outline" onClick={saveCustomPreset}>
              <Save className="w-4 h-4 mr-2" />
              Save Preset
            </Button>
            
            <Button variant="outline" onClick={exportConfiguration}>
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            
            <div className="relative">
              <Button variant="outline" onClick={() => document.getElementById('import-config')?.click()}>
                <Upload className="w-4 h-4 mr-2" />
                Import
              </Button>
              <input
                id="import-config"
                type="file"
                accept=".json"
                className="hidden"
                onChange={importConfiguration}
              />
            </div>
            
            <Button 
              variant={isMonitoring ? "destructive" : "default"}
              onClick={() => setIsMonitoring(!isMonitoring)}
            >
              <Activity className="w-4 h-4 mr-2" />
              {isMonitoring ? 'Stop' : 'Start'} Monitoring
            </Button>
          </div>

          <Tabs defaultValue="control" className="space-y-4">
            <TabsList>
              <TabsTrigger value="control">Pin Control</TabsTrigger>
              <TabsTrigger value="waveforms">Waveforms</TabsTrigger>
              <TabsTrigger value="logic">Logic Operations</TabsTrigger>
            </TabsList>

            <TabsContent value="control" className="space-y-4">
              <div className="grid gap-4">
                {activePins.length === 0 ? (
                  <div className="text-center text-muted-foreground py-8">
                    <Settings className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No active pins. Click on pin numbers below to activate them.</p>
                  </div>
                ) : (
                  activePins.map(pin => (
                    <Card key={pin.pin} className="p-4">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h4 className="font-medium">Pin {pin.pin}</h4>
                          <Input
                            value={pin.name}
                            onChange={(e) => updatePin(pin.pin, { name: e.target.value })}
                            className="w-32 text-sm mt-1"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={pin.mode === 'output' || pin.mode === 'pwm' ? 'default' : 'secondary'}>
                            {pin.mode.toUpperCase()}
                          </Badge>
                          <Switch
                            checked={pin.isActive}
                            onCheckedChange={() => togglePinActive(pin.pin)}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <Label>Mode</Label>
                          <Select
                            value={pin.mode}
                            onValueChange={(value) => updatePin(pin.pin, { mode: value as AdvancedGpioPin['mode'] })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="input">Input</SelectItem>
                              <SelectItem value="output">Output</SelectItem>
                              <SelectItem value="pwm">PWM</SelectItem>
                              <SelectItem value="analog">Analog</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {pin.mode === 'pwm' && (
                          <>
                            <div>
                              <Label>Frequency (Hz)</Label>
                              <Input
                                type="number"
                                value={pin.frequency}
                                onChange={(e) => updatePin(pin.pin, { frequency: parseInt(e.target.value) })}
                              />
                            </div>
                            <div>
                              <Label>Duty Cycle (%)</Label>
                              <div className="flex items-center gap-2">
                                <Slider
                                  value={[pin.dutyCycle || 50]}
                                  onValueChange={([value]) => updatePin(pin.pin, { dutyCycle: value })}
                                  max={100}
                                  step={1}
                                  className="flex-1"
                                />
                                <span className="text-sm w-12">{pin.dutyCycle}%</span>
                              </div>
                            </div>
                          </>
                        )}

                        {pin.mode === 'analog' && (
                          <>
                            <div>
                              <Label>Current Value</Label>
                              <div className="flex items-center gap-2">
                                <Progress value={(pin.value / (pin.analogRange?.max || 4095)) * 100} className="flex-1" />
                                <span className="text-sm w-16">{pin.value.toFixed(0)}</span>
                              </div>
                            </div>
                            <div>
                              <Label>Calibration Offset</Label>
                              <Input
                                type="number"
                                value={pin.calibration?.offset || 0}
                                onChange={(e) => updatePin(pin.pin, { 
                                  calibration: { ...pin.calibration, offset: parseFloat(e.target.value) || 0 }
                                })}
                              />
                            </div>
                          </>
                        )}

                        {pin.mode === 'output' && (
                          <div>
                            <Label>Output State</Label>
                            <div className="flex items-center gap-2 mt-2">
                              <Switch
                                checked={pin.value > 0}
                                onCheckedChange={(checked) => updatePin(pin.pin, { value: checked ? 1 : 0 })}
                              />
                              <span className="text-sm">{pin.value > 0 ? 'HIGH' : 'LOW'}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>

            <TabsContent value="waveforms" className="space-y-4">
              <div className="grid gap-4">
                {activePins.filter(pin => pin.waveform && pin.waveform.length > 0).map(pin => (
                  <Card key={pin.pin} className="p-4">
                    <h4 className="font-medium mb-2">{pin.name} (Pin {pin.pin})</h4>
                    <div className="h-24 bg-muted rounded relative overflow-hidden">
                      <svg className="w-full h-full">
                        <polyline
                          fill="none"
                          stroke="hsl(var(--primary))"
                          strokeWidth="2"
                          points={pin.waveform?.map((value, index) => 
                            `${(index / (pin.waveform!.length - 1)) * 100},${100 - (value / (pin.analogRange?.max || 4095)) * 100}`
                          ).join(' ') || ''}
                        />
                      </svg>
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="logic" className="space-y-4">
              <Card className="p-4">
                <h4 className="font-medium mb-4">Logic Operations</h4>
                <p className="text-muted-foreground">Configure logic operations between pins (AND, OR, XOR, etc.)</p>
                <div className="mt-4 p-4 bg-muted rounded">
                  <p className="text-sm text-muted-foreground">Logic operations will be available in the next update.</p>
                </div>
              </Card>
            </TabsContent>
          </Tabs>

          <div className="mt-6 pt-4 border-t">
            <div className="grid grid-cols-8 gap-1">
              {pins.slice(0, 40).map(pin => (
                <Button
                  key={pin.pin}
                  variant={pin.isActive ? "default" : "outline"}
                  size="sm"
                  className="w-12 h-8 text-xs"
                  onClick={() => togglePinActive(pin.pin)}
                >
                  {pin.pin}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};