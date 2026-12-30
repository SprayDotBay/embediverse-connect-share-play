import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Zap, 
  Thermometer, 
  Droplets, 
  Gauge,
  Wifi,
  Bluetooth,
  Activity
} from 'lucide-react';

interface SimulatedSensor {
  id: string;
  name: string;
  type: 'temperature' | 'humidity' | 'pressure' | 'light' | 'motion';
  value: number;
  unit: string;
  min: number;
  max: number;
  pin: string;
}

interface SimulatedActuator {
  id: string;
  name: string;
  type: 'led' | 'servo' | 'relay' | 'buzzer';
  state: boolean | number;
  pin: string;
}

interface SimulationState {
  isRunning: boolean;
  cpuUsage: number;
  memoryUsage: number;
  wifiConnected: boolean;
  bluetoothConnected: boolean;
  uptime: number;
}

export const HardwareSimulator = () => {
  const [simulationState, setSimulationState] = useState<SimulationState>({
    isRunning: false,
    cpuUsage: 15,
    memoryUsage: 45,
    wifiConnected: true,
    bluetoothConnected: false,
    uptime: 0
  });

  const [sensors, setSensors] = useState<SimulatedSensor[]>([
    {
      id: 'temp1',
      name: 'Temperature Sensor',
      type: 'temperature',
      value: 22.5,
      unit: '°C',
      min: -10,
      max: 50,
      pin: 'GPIO4'
    },
    {
      id: 'hum1',
      name: 'Humidity Sensor',
      type: 'humidity',
      value: 65,
      unit: '%',
      min: 0,
      max: 100,
      pin: 'GPIO5'
    },
    {
      id: 'light1',
      name: 'Light Sensor',
      type: 'light',
      value: 750,
      unit: 'lux',
      min: 0,
      max: 1000,
      pin: 'A0'
    }
  ]);

  const [actuators, setActuators] = useState<SimulatedActuator[]>([
    {
      id: 'led1',
      name: 'Built-in LED',
      type: 'led',
      state: false,
      pin: 'GPIO2'
    },
    {
      id: 'servo1',
      name: 'Servo Motor',
      type: 'servo',
      state: 90,
      pin: 'GPIO18'
    },
    {
      id: 'relay1',
      name: 'Relay Module',
      type: 'relay',
      state: false,
      pin: 'GPIO19'
    }
  ]);

  // Simulation logic
  useEffect(() => {
    if (!simulationState.isRunning) return;

    const interval = setInterval(() => {
      // Update sensor values with realistic variations
      setSensors(prev => prev.map(sensor => ({
        ...sensor,
        value: Math.max(sensor.min, Math.min(sensor.max, 
          sensor.value + (Math.random() - 0.5) * 2
        ))
      })));

      // Update system metrics
      setSimulationState(prev => ({
        ...prev,
        cpuUsage: Math.max(5, Math.min(95, prev.cpuUsage + (Math.random() - 0.5) * 10)),
        memoryUsage: Math.max(20, Math.min(90, prev.memoryUsage + (Math.random() - 0.5) * 5)),
        uptime: prev.uptime + 1
      }));
    }, 1000);

    return () => clearInterval(interval);
  }, [simulationState.isRunning]);

  const toggleSimulation = () => {
    setSimulationState(prev => ({
      ...prev,
      isRunning: !prev.isRunning,
      uptime: prev.isRunning ? 0 : prev.uptime
    }));
  };

  const resetSimulation = () => {
    setSimulationState(prev => ({
      ...prev,
      isRunning: false,
      cpuUsage: 15,
      memoryUsage: 45,
      uptime: 0
    }));
    
    setSensors(prev => prev.map(sensor => ({
      ...sensor,
      value: (sensor.min + sensor.max) / 2
    })));
    
    setActuators(prev => prev.map(actuator => ({
      ...actuator,
      state: actuator.type === 'servo' ? 90 : false
    })));
  };

  const toggleActuator = (id: string) => {
    setActuators(prev => prev.map(actuator => 
      actuator.id === id 
        ? { ...actuator, state: actuator.type === 'servo' ? actuator.state : !actuator.state }
        : actuator
    ));
  };

  const updateActuatorValue = (id: string, value: number) => {
    setActuators(prev => prev.map(actuator => 
      actuator.id === id ? { ...actuator, state: value } : actuator
    ));
  };

  const getSensorIcon = (type: string) => {
    switch (type) {
      case 'temperature': return <Thermometer className="h-4 w-4" />;
      case 'humidity': return <Droplets className="h-4 w-4" />;
      case 'pressure': return <Gauge className="h-4 w-4" />;
      case 'light': return <Zap className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Hardware Simulator</CardTitle>
              <CardDescription>
                Test your ESP32 code without physical hardware
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={toggleSimulation}
                variant={simulationState.isRunning ? "destructive" : "default"}
              >
                {simulationState.isRunning ? (
                  <>
                    <Pause className="mr-2 h-4 w-4" />
                    Stop
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-4 w-4" />
                    Start
                  </>
                )}
              </Button>
              <Button onClick={resetSimulation} variant="outline">
                <RotateCcw className="mr-2 h-4 w-4" />
                Reset
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4 mb-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4" />
                <span className="text-sm font-medium">Status</span>
              </div>
              <Badge variant={simulationState.isRunning ? "default" : "secondary"}>
                {simulationState.isRunning ? "Running" : "Stopped"}
              </Badge>
            </div>
            <div className="space-y-2">
              <span className="text-sm font-medium">Uptime</span>
              <div className="text-lg font-mono">
                {formatUptime(simulationState.uptime)}
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Wifi className="h-4 w-4" />
                <span className="text-sm font-medium">WiFi</span>
              </div>
              <Badge variant={simulationState.wifiConnected ? "default" : "secondary"}>
                {simulationState.wifiConnected ? "Connected" : "Disconnected"}
              </Badge>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Bluetooth className="h-4 w-4" />
                <span className="text-sm font-medium">Bluetooth</span>
              </div>
              <Badge variant={simulationState.bluetoothConnected ? "default" : "secondary"}>
                {simulationState.bluetoothConnected ? "Connected" : "Disconnected"}
              </Badge>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 mb-6">
            <div className="space-y-2">
              <span className="text-sm font-medium">CPU Usage</span>
              <Progress value={simulationState.cpuUsage} className="h-2" />
              <span className="text-xs text-muted-foreground">
                {simulationState.cpuUsage.toFixed(1)}%
              </span>
            </div>
            <div className="space-y-2">
              <span className="text-sm font-medium">Memory Usage</span>
              <Progress value={simulationState.memoryUsage} className="h-2" />
              <span className="text-xs text-muted-foreground">
                {simulationState.memoryUsage.toFixed(1)}%
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="sensors" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="sensors">Sensors</TabsTrigger>
          <TabsTrigger value="actuators">Actuators</TabsTrigger>
        </TabsList>
        
        <TabsContent value="sensors" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {sensors.map((sensor) => (
              <Card key={sensor.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2">
                    {getSensorIcon(sensor.type)}
                    <CardTitle className="text-lg">{sensor.name}</CardTitle>
                  </div>
                  <Badge variant="outline">{sensor.pin}</Badge>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold mb-2">
                    {sensor.value.toFixed(1)} {sensor.unit}
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Min: {sensor.min}</span>
                    <span>Max: {sensor.max}</span>
                  </div>
                  <Progress 
                    value={((sensor.value - sensor.min) / (sensor.max - sensor.min)) * 100} 
                    className="h-1 mt-2" 
                  />
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
        
        <TabsContent value="actuators" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {actuators.map((actuator) => (
              <Card key={actuator.id}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{actuator.name}</CardTitle>
                    <Badge variant="outline">{actuator.pin}</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {actuator.type === 'servo' ? (
                    <div className="space-y-4">
                      <div className="text-2xl font-bold">
                        {actuator.state}°
                      </div>
                      <Slider
                        value={[actuator.state as number]}
                        onValueChange={([value]) => updateActuatorValue(actuator.id, value)}
                        max={180}
                        step={1}
                        className="w-full"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-medium">
                        {actuator.state ? 'ON' : 'OFF'}
                      </span>
                      <Switch
                        checked={actuator.state as boolean}
                        onCheckedChange={() => toggleActuator(actuator.id)}
                      />
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};