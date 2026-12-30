import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Activity, 
  Zap, 
  BarChart3, 
  Settings, 
  Play, 
  Pause, 
  Square,
  Download,
  Upload,
  Cpu
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface SignalData {
  timestamp: number;
  value: number;
  channel: number;
}

interface TriggerSettings {
  type: 'rising' | 'falling' | 'both' | 'level';
  level: number;
  channel: number;
  enabled: boolean;
}

interface MeasurementData {
  frequency: number;
  period: number;
  dutyCycle: number;
  amplitude: number;
  rms: number;
  peak: number;
}

const SAMPLE_RATES = [
  { value: 1000, label: '1 kHz' },
  { value: 10000, label: '10 kHz' },
  { value: 100000, label: '100 kHz' },
  { value: 1000000, label: '1 MHz' },
  { value: 10000000, label: '10 MHz' }
];

const CHANNEL_COLORS = [
  '#3b82f6', // Blue
  '#ef4444', // Red
  '#10b981', // Green
  '#f59e0b', // Amber
  '#8b5cf6', // Purple
  '#06b6d4', // Cyan
  '#f97316', // Orange
  '#84cc16'  // Lime
];

export const SignalAnalysisTools: React.FC = () => {
  const [isCapturing, setIsCapturing] = useState(false);
  const [sampleRate, setSampleRate] = useState(100000);
  const [bufferSize, setBufferSize] = useState(1000);
  const [signalData, setSignalData] = useState<SignalData[]>([]);
  const [activeChannels, setActiveChannels] = useState<number[]>([0, 1]);
  const [triggerSettings, setTriggerSettings] = useState<TriggerSettings>({
    type: 'rising',
    level: 2.5,
    channel: 0,
    enabled: false
  });
  const [measurements, setMeasurements] = useState<Record<number, MeasurementData>>({});
  const [timebase, setTimebase] = useState(1); // ms/div
  const [voltage, setVoltage] = useState(1); // V/div
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const { toast } = useToast();

  useEffect(() => {
    if (isCapturing) {
      startCapture();
    } else {
      stopCapture();
    }
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isCapturing, sampleRate, activeChannels]);

  useEffect(() => {
    drawSignals();
    calculateMeasurements();
  }, [signalData, timebase, voltage, activeChannels]);

  const startCapture = () => {
    const captureInterval = 1000 / sampleRate;
    let lastTime = Date.now();
    
    const capture = () => {
      const now = Date.now();
      const deltaTime = now - lastTime;
      
      if (deltaTime >= captureInterval) {
        // Generate sample data for demonstration
        activeChannels.forEach(channel => {
          const baseFreq = 1000 + channel * 500; // Different frequency per channel
          const time = now / 1000;
          
          let value: number;
          switch (channel) {
            case 0:
              // Square wave
              value = Math.sin(2 * Math.PI * baseFreq * time) > 0 ? 3.3 : 0;
              break;
            case 1:
              // Sine wave with noise
              value = 1.65 + 1.5 * Math.sin(2 * Math.PI * baseFreq * time) + (Math.random() - 0.5) * 0.2;
              break;
            case 2:
              // Sawtooth wave
              value = 3.3 * ((baseFreq * time) % 1);
              break;
            default: {
              // Triangle wave
              const t = (baseFreq * time) % 1;
              value = 3.3 * (t < 0.5 ? 2 * t : 2 * (1 - t));
            }
          }
          
          const newData: SignalData = {
            timestamp: now,
            value,
            channel
          };
          
          setSignalData(prev => {
            const filtered = prev.filter(d => d.channel !== channel || now - d.timestamp < bufferSize * captureInterval);
            return [...filtered, newData].slice(-bufferSize * activeChannels.length);
          });
        });
        
        lastTime = now;
      }
      
      if (isCapturing) {
        animationRef.current = requestAnimationFrame(capture);
      }
    };
    
    capture();
  };

  const stopCapture = () => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
  };

  const drawSignals = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvas;
    ctx.clearRect(0, 0, width, height);

    // Draw grid
    ctx.strokeStyle = '#374151';
    ctx.lineWidth = 1;
    
    // Vertical grid lines (time)
    const timeStep = width / 10;
    for (let i = 0; i <= 10; i++) {
      const x = i * timeStep;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    
    // Horizontal grid lines (voltage)
    const voltageStep = height / 8;
    for (let i = 0; i <= 8; i++) {
      const y = i * voltageStep;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Draw center line
    ctx.strokeStyle = '#6b7280';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.stroke();

    // Draw signals
    activeChannels.forEach(channel => {
      const channelData = signalData.filter(d => d.channel === channel);
      if (channelData.length < 2) return;

      ctx.strokeStyle = CHANNEL_COLORS[channel % CHANNEL_COLORS.length];
      ctx.lineWidth = 2;
      ctx.beginPath();

      const minTime = Math.min(...channelData.map(d => d.timestamp));
      const maxTime = Math.max(...channelData.map(d => d.timestamp));
      const timeRange = maxTime - minTime || 1;

      channelData.forEach((point, index) => {
        const x = ((point.timestamp - minTime) / timeRange) * width;
        const y = height - ((point.value / (voltage * 8)) * height);
        
        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });

      ctx.stroke();
    });

    // Draw trigger line if enabled
    if (triggerSettings.enabled) {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      const triggerY = height - ((triggerSettings.level / (voltage * 8)) * height);
      ctx.beginPath();
      ctx.moveTo(0, triggerY);
      ctx.lineTo(width, triggerY);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  };

  const calculateMeasurements = () => {
    const newMeasurements: Record<number, MeasurementData> = {};

    activeChannels.forEach(channel => {
      const channelData = signalData
        .filter(d => d.channel === channel)
        .sort((a, b) => a.timestamp - b.timestamp);

      if (channelData.length < 10) return;

      const values = channelData.map(d => d.value);
      const times = channelData.map(d => d.timestamp);

      // Calculate basic statistics
      const min = Math.min(...values);
      const max = Math.max(...values);
      const amplitude = max - min;
      const rms = Math.sqrt(values.reduce((sum, v) => sum + v * v, 0) / values.length);

      // Estimate frequency (simple zero-crossing method)
      let crossings = 0;
      const threshold = (min + max) / 2;
      for (let i = 1; i < values.length; i++) {
        if ((values[i-1] < threshold && values[i] >= threshold) ||
            (values[i-1] >= threshold && values[i] < threshold)) {
          crossings++;
        }
      }
      
      const timeSpan = (times[times.length - 1] - times[0]) / 1000; // Convert to seconds
      const frequency = crossings / (2 * timeSpan);
      const period = frequency > 0 ? 1 / frequency : 0;

      // Calculate duty cycle for digital signals
      const highTime = values.filter(v => v > threshold).length;
      const dutyCycle = (highTime / values.length) * 100;

      newMeasurements[channel] = {
        frequency,
        period,
        dutyCycle,
        amplitude,
        rms,
        peak: max
      };
    });

    setMeasurements(newMeasurements);
  };

  const exportData = () => {
    const dataToExport = {
      timestamp: new Date().toISOString(),
      sampleRate,
      channels: activeChannels,
      data: signalData,
      measurements
    };

    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `signal_capture_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);

    toast({
      title: "Data Exported",
      description: "Signal data exported successfully",
    });
  };

  const toggleChannel = (channel: number) => {
    setActiveChannels(prev => 
      prev.includes(channel) 
        ? prev.filter(c => c !== channel)
        : [...prev, channel]
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Signal Analysis Tools
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="oscilloscope" className="space-y-6">
            <TabsList>
              <TabsTrigger value="oscilloscope">Digital Oscilloscope</TabsTrigger>
              <TabsTrigger value="logic">Logic Analyzer</TabsTrigger>
              <TabsTrigger value="generator">Signal Generator</TabsTrigger>
              <TabsTrigger value="protocol">Protocol Analyzer</TabsTrigger>
            </TabsList>

            <TabsContent value="oscilloscope" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="space-y-4">
                  <Card className="p-4">
                    <h4 className="font-medium mb-3">Acquisition</h4>
                    <div className="space-y-3">
                      <div>
                        <Label className="text-sm">Sample Rate</Label>
                        <Select value={sampleRate.toString()} onValueChange={(v) => setSampleRate(parseInt(v))}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {SAMPLE_RATES.map(rate => (
                              <SelectItem key={rate.value} value={rate.value.toString()}>
                                {rate.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label className="text-sm">Buffer Size</Label>
                        <Input
                          type="number"
                          value={bufferSize}
                          onChange={(e) => setBufferSize(parseInt(e.target.value) || 1000)}
                          min={100}
                          max={10000}
                        />
                      </div>

                      <div className="flex gap-2">
                        <Button
                          variant={isCapturing ? "destructive" : "default"}
                          onClick={() => setIsCapturing(!isCapturing)}
                          className="flex-1"
                        >
                          {isCapturing ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
                          {isCapturing ? 'Stop' : 'Start'}
                        </Button>
                        <Button variant="outline" onClick={() => setSignalData([])}>
                          <Square className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>

                  <Card className="p-4">
                    <h4 className="font-medium mb-3">Channels</h4>
                    <div className="space-y-2">
                      {[0, 1, 2, 3].map(channel => (
                        <div key={channel} className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id={`ch${channel}`}
                            checked={activeChannels.includes(channel)}
                            onChange={() => toggleChannel(channel)}
                          />
                          <div 
                            className="w-4 h-4 rounded" 
                            style={{ backgroundColor: CHANNEL_COLORS[channel] }}
                          />
                          <Label htmlFor={`ch${channel}`} className="text-sm">
                            CH{channel + 1}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </Card>

                  <Card className="p-4">
                    <h4 className="font-medium mb-3">Trigger</h4>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="trigger-enable"
                          checked={triggerSettings.enabled}
                          onChange={(e) => setTriggerSettings(prev => ({ ...prev, enabled: e.target.checked }))}
                        />
                        <Label htmlFor="trigger-enable" className="text-sm">Enable</Label>
                      </div>
                      
                      <div>
                        <Label className="text-sm">Type</Label>
                        <Select 
                          value={triggerSettings.type} 
                          onValueChange={(v) => setTriggerSettings(prev => ({ ...prev, type: v as TriggerSettings['type'] }))}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="rising">Rising Edge</SelectItem>
                            <SelectItem value="falling">Falling Edge</SelectItem>
                            <SelectItem value="both">Both Edges</SelectItem>
                            <SelectItem value="level">Level</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label className="text-sm">Level (V)</Label>
                        <Input
                          type="number"
                          value={triggerSettings.level}
                          onChange={(e) => setTriggerSettings(prev => ({ ...prev, level: parseFloat(e.target.value) || 0 }))}
                          step={0.1}
                          min={0}
                          max={5}
                        />
                      </div>
                    </div>
                  </Card>
                </div>

                <div className="lg:col-span-3 space-y-4">
                  <Card className="p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-medium">Waveform Display</h4>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <Label className="text-sm">Time/div:</Label>
                          <Select value={timebase.toString()} onValueChange={(v) => setTimebase(parseFloat(v))}>
                            <SelectTrigger className="w-20">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="0.1">100μs</SelectItem>
                              <SelectItem value="0.5">500μs</SelectItem>
                              <SelectItem value="1">1ms</SelectItem>
                              <SelectItem value="5">5ms</SelectItem>
                              <SelectItem value="10">10ms</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex items-center gap-2">
                          <Label className="text-sm">V/div:</Label>
                          <Select value={voltage.toString()} onValueChange={(v) => setVoltage(parseFloat(v))}>
                            <SelectTrigger className="w-20">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="0.5">0.5V</SelectItem>
                              <SelectItem value="1">1V</SelectItem>
                              <SelectItem value="2">2V</SelectItem>
                              <SelectItem value="5">5V</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <Button variant="outline" size="sm" onClick={exportData}>
                          <Download className="w-4 h-4 mr-2" />
                          Export
                        </Button>
                      </div>
                    </div>
                    <canvas
                      ref={canvasRef}
                      width={800}
                      height={400}
                      className="border rounded bg-black"
                    />
                  </Card>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeChannels.map(channel => {
                      const measurement = measurements[channel];
                      if (!measurement) return null;

                      return (
                        <Card key={channel} className="p-4">
                          <div className="flex items-center gap-2 mb-3">
                            <div 
                              className="w-4 h-4 rounded" 
                              style={{ backgroundColor: CHANNEL_COLORS[channel] }}
                            />
                            <h4 className="font-medium">Channel {channel + 1} Measurements</h4>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>Frequency:</div>
                            <div>{measurement.frequency.toFixed(0)} Hz</div>
                            <div>Period:</div>
                            <div>{(measurement.period * 1000).toFixed(2)} ms</div>
                            <div>Duty Cycle:</div>
                            <div>{measurement.dutyCycle.toFixed(1)}%</div>
                            <div>Amplitude:</div>
                            <div>{measurement.amplitude.toFixed(2)} V</div>
                            <div>RMS:</div>
                            <div>{measurement.rms.toFixed(2)} V</div>
                            <div>Peak:</div>
                            <div>{measurement.peak.toFixed(2)} V</div>
                          </div>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="logic" className="space-y-4">
              <Card className="p-6">
                <h4 className="font-medium mb-4">Logic Analyzer</h4>
                <div className="text-center text-muted-foreground py-12">
                  <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Logic analyzer functionality will be available in the next update.</p>
                  <p className="text-sm mt-2">Multi-channel digital signal analysis with protocol decoding.</p>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="generator" className="space-y-4">
              <Card className="p-6">
                <h4 className="font-medium mb-4">Signal Generator</h4>
                <div className="text-center text-muted-foreground py-12">
                  <Zap className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Signal generator functionality will be available in the next update.</p>
                  <p className="text-sm mt-2">Generate sine, square, triangle, and custom waveforms.</p>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="protocol" className="space-y-4">
              <Card className="p-6">
                <h4 className="font-medium mb-4">Protocol Analyzer</h4>
                <div className="text-center text-muted-foreground py-12">
                  <Cpu className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Protocol analyzer functionality will be available in the next update.</p>
                  <p className="text-sm mt-2">Decode UART, SPI, I2C, and other communication protocols.</p>
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};