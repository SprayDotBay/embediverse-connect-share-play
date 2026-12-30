import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { 
  Cpu, 
  Zap, 
  Thermometer, 
  Droplets, 
  Sun, 
  Move, 
  Volume2,
  RotateCcw,
  Play,
  Pause,
  Settings
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Pin {
  number: number;
  name: string;
  type: 'gpio' | 'power' | 'ground' | 'analog';
  mode: 'input' | 'output' | 'pwm';
  value: number;
  connected: boolean;
  x: number;
  y: number;
}

interface Component {
  id: string;
  type: 'led' | 'button' | 'sensor' | 'motor' | 'resistor';
  name: string;
  pin?: number;
  value: number;
  x: number;
  y: number;
  color?: string;
  connected: boolean;
}

const ESP32_PINS: Pin[] = [
  // Left side pins
  { number: 3, name: 'RX0', type: 'gpio', mode: 'input', value: 0, connected: false, x: 50, y: 100 },
  { number: 1, name: 'TX0', type: 'gpio', mode: 'output', value: 0, connected: false, x: 50, y: 120 },
  { number: 22, name: 'GPIO22', type: 'gpio', mode: 'input', value: 0, connected: false, x: 50, y: 140 },
  { number: 19, name: 'GPIO19', type: 'gpio', mode: 'output', value: 0, connected: false, x: 50, y: 160 },
  { number: 21, name: 'GPIO21', type: 'gpio', mode: 'input', value: 0, connected: false, x: 50, y: 180 },
  { number: 18, name: 'GPIO18', type: 'gpio', mode: 'pwm', value: 0, connected: false, x: 50, y: 200 },
  { number: 5, name: 'GPIO5', type: 'gpio', mode: 'output', value: 0, connected: false, x: 50, y: 220 },
  { number: 17, name: 'GPIO17', type: 'gpio', mode: 'output', value: 0, connected: false, x: 50, y: 240 },
  { number: 16, name: 'GPIO16', type: 'gpio', mode: 'output', value: 0, connected: false, x: 50, y: 260 },
  { number: 4, name: 'GPIO4', type: 'gpio', mode: 'input', value: 0, connected: false, x: 50, y: 280 },
  { number: 2, name: 'GPIO2', type: 'gpio', mode: 'output', value: 0, connected: false, x: 50, y: 300 },
  { number: 15, name: 'GPIO15', type: 'gpio', mode: 'input', value: 0, connected: false, x: 50, y: 320 },
  
  // Right side pins
  { number: 0, name: 'GPIO0', type: 'gpio', mode: 'input', value: 0, connected: false, x: 350, y: 100 },
  { number: 32, name: 'GPIO32', type: 'analog', mode: 'input', value: 0, connected: false, x: 350, y: 120 },
  { number: 33, name: 'GPIO33', type: 'analog', mode: 'input', value: 0, connected: false, x: 350, y: 140 },
  { number: 25, name: 'GPIO25', type: 'gpio', mode: 'output', value: 0, connected: false, x: 350, y: 160 },
  { number: 26, name: 'GPIO26', type: 'gpio', mode: 'pwm', value: 0, connected: false, x: 350, y: 180 },
  { number: 27, name: 'GPIO27', type: 'gpio', mode: 'output', value: 0, connected: false, x: 350, y: 200 },
  { number: 14, name: 'GPIO14', type: 'gpio', mode: 'output', value: 0, connected: false, x: 350, y: 220 },
  { number: 12, name: 'GPIO12', type: 'gpio', mode: 'pwm', value: 0, connected: false, x: 350, y: 240 },
  { number: 13, name: 'GPIO13', type: 'gpio', mode: 'output', value: 0, connected: false, x: 350, y: 260 },
  { number: 35, name: 'GPIO35', type: 'analog', mode: 'input', value: 0, connected: false, x: 350, y: 280 },
  { number: 34, name: 'GPIO34', type: 'analog', mode: 'input', value: 0, connected: false, x: 350, y: 300 },
  { number: 39, name: 'GPIO39', type: 'analog', mode: 'input', value: 0, connected: false, x: 350, y: 320 },
];

const COMPONENT_TEMPLATES: Omit<Component, 'id' | 'x' | 'y' | 'connected'>[] = [
  { type: 'led', name: 'LED', value: 0, color: '#ff0000' },
  { type: 'button', name: 'Push Button', value: 0 },
  { type: 'sensor', name: 'Temperature Sensor', value: 25 },
  { type: 'sensor', name: 'Light Sensor', value: 512 },
  { type: 'motor', name: 'Servo Motor', value: 90 },
  { type: 'resistor', name: '10kΩ Resistor', value: 10000 },
];

export const InteractiveHardwareSimulator: React.FC = () => {
  const [pins, setPins] = useState<Pin[]>(ESP32_PINS);
  const [components, setComponents] = useState<Component[]>([]);
  const [selectedPin, setSelectedPin] = useState<number | null>(null);
  const [selectedComponent, setSelectedComponent] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationSpeed, setSimulationSpeed] = useState(1);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isSimulating) {
      interval = setInterval(() => {
        // Simulate analog sensors
        setComponents(prev => prev.map(comp => {
          if (comp.type === 'sensor' && comp.connected) {
            const variation = (Math.random() - 0.5) * 10;
            const newValue = Math.max(0, Math.min(1023, comp.value + variation));
            return { ...comp, value: newValue };
          }
          return comp;
        }));

        // Update connected pins based on components
        setPins(prev => prev.map(pin => {
          const connectedComponent = components.find(comp => comp.pin === pin.number);
          if (connectedComponent) {
            if (connectedComponent.type === 'sensor') {
              return { ...pin, value: connectedComponent.value };
            } else if (connectedComponent.type === 'led' && pin.mode === 'output') {
              return { ...pin, value: connectedComponent.value };
            }
          }
          return pin;
        }));
      }, 1000 / simulationSpeed);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isSimulating, simulationSpeed, components]);

  useEffect(() => {
    drawCircuit();
  }, [pins, components, selectedPin, selectedComponent]);

  const drawCircuit = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw ESP32 board
    ctx.fillStyle = '#2d3748';
    ctx.fillRect(100, 80, 200, 280);
    ctx.fillStyle = '#ffffff';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ESP32', 200, 100);

    // Draw pins
    pins.forEach(pin => {
      const isSelected = selectedPin === pin.number;
      const isConnected = pin.connected;
      
      ctx.fillStyle = isSelected ? '#3b82f6' : isConnected ? '#10b981' : '#6b7280';
      ctx.fillRect(pin.x - 8, pin.y - 4, 16, 8);
      
      ctx.fillStyle = '#ffffff';
      ctx.font = '10px sans-serif';
      ctx.textAlign = pin.x < 200 ? 'right' : 'left';
      ctx.fillText(pin.name, pin.x + (pin.x < 200 ? -12 : 12), pin.y + 3);
      
      // Draw pin number
      ctx.fillStyle = '#000000';
      ctx.textAlign = 'center';
      ctx.fillText(pin.number.toString(), pin.x, pin.y + 3);
    });

    // Draw components
    components.forEach(comp => {
      const isSelected = selectedComponent === comp.id;
      
      ctx.save();
      ctx.translate(comp.x, comp.y);
      
      switch (comp.type) {
        case 'led':
          ctx.fillStyle = comp.connected && comp.value > 0 ? (comp.color || '#ff0000') : '#404040';
          ctx.beginPath();
          ctx.arc(0, 0, 12, 0, 2 * Math.PI);
          ctx.fill();
          if (isSelected) {
            ctx.strokeStyle = '#3b82f6';
            ctx.lineWidth = 2;
            ctx.stroke();
          }
          break;
          
        case 'button':
          ctx.fillStyle = comp.value > 0 ? '#10b981' : '#6b7280';
          ctx.fillRect(-8, -8, 16, 16);
          if (isSelected) {
            ctx.strokeStyle = '#3b82f6';
            ctx.lineWidth = 2;
            ctx.strokeRect(-8, -8, 16, 16);
          }
          break;
          
        case 'sensor':
          ctx.fillStyle = '#8b5cf6';
          ctx.beginPath();
          ctx.roundRect(-12, -8, 24, 16, 4);
          ctx.fill();
          if (isSelected) {
            ctx.strokeStyle = '#3b82f6';
            ctx.lineWidth = 2;
            ctx.stroke();
          }
          break;
          
        case 'motor':
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath();
          ctx.arc(0, 0, 15, 0, 2 * Math.PI);
          ctx.fill();
          // Draw servo horn
          ctx.save();
          ctx.rotate((comp.value * Math.PI) / 180);
          ctx.strokeStyle = '#000000';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(12, 0);
          ctx.stroke();
          ctx.restore();
          if (isSelected) {
            ctx.strokeStyle = '#3b82f6';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, 15, 0, 2 * Math.PI);
            ctx.stroke();
          }
          break;
          
        case 'resistor':
          ctx.strokeStyle = '#a78bfa';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(-15, 0);
          ctx.lineTo(-10, -5);
          ctx.lineTo(-5, 5);
          ctx.lineTo(0, -5);
          ctx.lineTo(5, 5);
          ctx.lineTo(10, -5);
          ctx.lineTo(15, 0);
          ctx.stroke();
          if (isSelected) {
            ctx.strokeStyle = '#3b82f6';
            ctx.lineWidth = 2;
            ctx.strokeRect(-15, -8, 30, 16);
          }
          break;
      }
      
      ctx.restore();
      
      // Draw component label
      ctx.fillStyle = '#374151';
      ctx.font = '12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(comp.name, comp.x, comp.y + 25);
      
      // Draw connection line
      if (comp.pin !== undefined) {
        const pin = pins.find(p => p.number === comp.pin);
        if (pin) {
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(comp.x, comp.y);
          ctx.lineTo(pin.x, pin.y);
          ctx.stroke();
        }
      }
    });
  };

  const addComponent = (template: Omit<Component, 'id' | 'x' | 'y' | 'connected'>) => {
    const newComponent: Component = {
      ...template,
      id: `${template.type}_${Date.now()}`,
      x: 500 + Math.random() * 100,
      y: 150 + Math.random() * 200,
      connected: false,
    };
    
    setComponents(prev => [...prev, newComponent]);
    setSelectedComponent(newComponent.id);
  };

  const connectComponent = (componentId: string, pinNumber: number) => {
    setComponents(prev => prev.map(comp => 
      comp.id === componentId ? { ...comp, pin: pinNumber, connected: true } : comp
    ));
    
    setPins(prev => prev.map(pin => 
      pin.number === pinNumber ? { ...pin, connected: true } : pin
    ));
    
    toast({
      title: "Component Connected",
      description: `Connected to GPIO ${pinNumber}`,
    });
  };

  const updateComponentValue = (componentId: string, value: number) => {
    setComponents(prev => prev.map(comp => 
      comp.id === componentId ? { ...comp, value } : comp
    ));
  };

  const resetCircuit = () => {
    setComponents([]);
    setPins(ESP32_PINS);
    setSelectedPin(null);
    setSelectedComponent(null);
    setIsSimulating(false);
    toast({
      title: "Circuit Reset",
      description: "All components removed and pins reset",
    });
  };

  const selectedComp = components.find(comp => comp.id === selectedComponent);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Cpu className="w-5 h-5" />
              Interactive Hardware Simulator
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button
                variant={isSimulating ? "destructive" : "default"}
                onClick={() => setIsSimulating(!isSimulating)}
              >
                {isSimulating ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                {isSimulating ? 'Stop' : 'Start'} Simulation
              </Button>
              <Button variant="outline" onClick={resetCircuit}>
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="circuit" className="space-y-4">
            <TabsList>
              <TabsTrigger value="circuit">Circuit Designer</TabsTrigger>
              <TabsTrigger value="components">Component Library</TabsTrigger>
              <TabsTrigger value="monitor">Live Monitor</TabsTrigger>
            </TabsList>

            <TabsContent value="circuit" className="space-y-4">
              <div className="border rounded-lg p-4 bg-muted/20">
                <canvas
                  ref={canvasRef}
                  width={800}
                  height={500}
                  className="border rounded cursor-crosshair"
                  onClick={(e) => {
                    const rect = canvasRef.current?.getBoundingClientRect();
                    if (!rect) return;
                    
                    const x = e.clientX - rect.left;
                    const y = e.clientY - rect.top;
                    
                    // Check if clicked on a pin
                    const clickedPin = pins.find(pin => 
                      Math.abs(pin.x - x) < 15 && Math.abs(pin.y - y) < 10
                    );
                    
                    if (clickedPin) {
                      setSelectedPin(clickedPin.number);
                      if (selectedComponent) {
                        connectComponent(selectedComponent, clickedPin.number);
                      }
                    }
                    
                    // Check if clicked on a component
                    const clickedComponent = components.find(comp =>
                      Math.abs(comp.x - x) < 20 && Math.abs(comp.y - y) < 20
                    );
                    
                    if (clickedComponent) {
                      setSelectedComponent(clickedComponent.id);
                    }
                  }}
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card className="p-4">
                  <h4 className="font-medium mb-2">Selected Pin</h4>
                  {selectedPin !== null ? (
                    <div className="space-y-2">
                      <p className="text-sm">GPIO {selectedPin}</p>
                      <Badge variant="outline">
                        {pins.find(p => p.number === selectedPin)?.mode}
                      </Badge>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Click on a pin to select</p>
                  )}
                </Card>

                <Card className="p-4">
                  <h4 className="font-medium mb-2">Selected Component</h4>
                  {selectedComp ? (
                    <div className="space-y-3">
                      <p className="text-sm font-medium">{selectedComp.name}</p>
                      
                      {selectedComp.type === 'led' && (
                        <div>
                          <label className="text-sm">Brightness</label>
                          <Slider
                            value={[selectedComp.value]}
                            onValueChange={([value]) => updateComponentValue(selectedComp.id, value)}
                            max={255}
                            step={1}
                            className="mt-1"
                          />
                        </div>
                      )}
                      
                      {selectedComp.type === 'motor' && (
                        <div>
                          <label className="text-sm">Angle (°)</label>
                          <Slider
                            value={[selectedComp.value]}
                            onValueChange={([value]) => updateComponentValue(selectedComp.id, value)}
                            max={180}
                            step={1}
                            className="mt-1"
                          />
                        </div>
                      )}
                      
                      {selectedComp.type === 'sensor' && (
                        <div>
                          <label className="text-sm">Value</label>
                          <Progress value={(selectedComp.value / 1023) * 100} className="mt-1" />
                          <p className="text-xs text-muted-foreground mt-1">{selectedComp.value.toFixed(0)}</p>
                        </div>
                      )}
                      
                      {selectedComp.pin && (
                        <Badge variant="default">Connected to GPIO {selectedComp.pin}</Badge>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Click on a component to select</p>
                  )}
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="components" className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {COMPONENT_TEMPLATES.map((template, index) => (
                  <Card 
                    key={index}
                    className="p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => addComponent(template)}
                  >
                    <div className="flex flex-col items-center gap-2">
                      {template.type === 'led' && <Zap className="w-8 h-8 text-yellow-500" />}
                      {template.type === 'button' && <Settings className="w-8 h-8 text-blue-500" />}
                      {template.type === 'sensor' && <Thermometer className="w-8 h-8 text-purple-500" />}
                      {template.type === 'motor' && <Move className="w-8 h-8 text-orange-500" />}
                      {template.type === 'resistor' && <Volume2 className="w-8 h-8 text-gray-500" />}
                      <p className="text-xs text-center">{template.name}</p>
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="monitor" className="space-y-4">
              <div className="grid gap-4">
                <Card className="p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-medium">Simulation Speed</h4>
                    <div className="flex items-center gap-2">
                      <span className="text-sm">1x</span>
                      <Slider
                        value={[simulationSpeed]}
                        onValueChange={([value]) => setSimulationSpeed(value)}
                        min={0.1}
                        max={5}
                        step={0.1}
                        className="w-32"
                      />
                      <span className="text-sm">5x</span>
                    </div>
                  </div>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {components.filter(comp => comp.connected).map(comp => (
                    <Card key={comp.id} className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        {comp.type === 'led' && <Zap className="w-4 h-4" />}
                        {comp.type === 'sensor' && <Thermometer className="w-4 h-4" />}
                        {comp.type === 'motor' && <Move className="w-4 h-4" />}
                        <span className="font-medium">{comp.name}</span>
                        <Badge variant="outline" className="ml-auto">GPIO {comp.pin}</Badge>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Value:</span>
                          <span>{comp.value.toFixed(comp.type === 'sensor' ? 0 : 1)}</span>
                        </div>
                        
                        <Progress 
                          value={comp.type === 'sensor' ? (comp.value / 1023) * 100 : 
                                 comp.type === 'motor' ? (comp.value / 180) * 100 :
                                 (comp.value / 255) * 100} 
                        />
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};