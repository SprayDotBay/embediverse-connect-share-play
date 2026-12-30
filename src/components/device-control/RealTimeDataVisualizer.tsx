import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Play, Pause, Download, Settings, TrendingUp, Thermometer, Droplets, Eye, Zap } from 'lucide-react';
import { ConnectedDevice, DeviceSensor } from './UnifiedControlPanel';

interface DataPoint {
  timestamp: string;
  [key: string]: string | number;
}

interface RealTimeDataVisualizerProps {
  device: ConnectedDevice;
}

export const RealTimeDataVisualizer: React.FC<RealTimeDataVisualizerProps> = ({ device }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [dataHistory, setDataHistory] = useState<DataPoint[]>([]);
  const [selectedSensors, setSelectedSensors] = useState<string[]>(
    device.sensors.filter(s => s.isActive).map(s => s.id)
  );

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (isRecording && device.sensors.length > 0) {
      interval = setInterval(() => {
        const newDataPoint: DataPoint = {
          timestamp: new Date().toLocaleTimeString(),
        };
        
        // Generate realistic sensor data with some variation
        device.sensors.forEach(sensor => {
          if (selectedSensors.includes(sensor.id)) {
            let value = sensor.value;
            
            // Add realistic variations based on sensor type
            switch (sensor.type) {
              case 'temperature':
                value += (Math.random() - 0.5) * 2; // ±1°C variation
                break;
              case 'humidity':
                value += (Math.random() - 0.5) * 5; // ±2.5% variation
                break;
              case 'light':
                value += (Math.random() - 0.5) * 100; // ±50 lux variation
                break;
              case 'pressure':
                value += (Math.random() - 0.5) * 10; // ±5 hPa variation
                break;
              default:
                value += (Math.random() - 0.5) * (value * 0.1);
            }
            
            newDataPoint[sensor.id] = Math.max(0, Number(value.toFixed(2)));
          }
        });
        
        setDataHistory(prev => {
          const newHistory = [...prev, newDataPoint];
          // Keep only last 50 data points for performance
          return newHistory.slice(-50);
        });
      }, 1000); // Update every second
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRecording, device.sensors, selectedSensors]);

  const toggleRecording = () => {
    setIsRecording(!isRecording);
  };

  const exportData = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Timestamp," + selectedSensors.map(id => {
          const sensor = device.sensors.find(s => s.id === id);
          return `${sensor?.name} (${sensor?.unit})`;
        }).join(",") + "\n"
      + dataHistory.map(row => 
          row.timestamp + "," + selectedSensors.map(id => row[id] || '').join(",")
        ).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${device.name}_sensor_data_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const toggleSensor = (sensorId: string) => {
    setSelectedSensors(prev => 
      prev.includes(sensorId) 
        ? prev.filter(id => id !== sensorId)
        : [...prev, sensorId]
    );
  };

  const getSensorIcon = (type: string) => {
    switch (type) {
      case 'temperature': return <Thermometer className="h-4 w-4" />;
      case 'humidity': return <Droplets className="h-4 w-4" />;
      case 'light': return <Eye className="h-4 w-4" />;
      case 'pressure': return <TrendingUp className="h-4 w-4" />;
      default: return <Zap className="h-4 w-4" />;
    }
  };

  const getSensorColor = (index: number) => {
    const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1', '#d084d0'];
    return colors[index % colors.length];
  };

  return (
    <div className="space-y-4 h-full flex flex-col">
      {/* Controls */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">Real-Time Data Collection</CardTitle>
            <div className="flex gap-2">
              <Button
                onClick={toggleRecording}
                size="sm"
                variant={isRecording ? "destructive" : "default"}
              >
                {isRecording ? <Pause className="h-4 w-4 mr-1" /> : <Play className="h-4 w-4 mr-1" />}
                {isRecording ? 'Stop' : 'Start'}
              </Button>
              <Button onClick={exportData} size="sm" variant="outline" disabled={dataHistory.length === 0}>
                <Download className="h-4 w-4 mr-1" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {device.sensors.map((sensor) => (
              <Badge
                key={sensor.id}
                variant={selectedSensors.includes(sensor.id) ? "default" : "outline"}
                className="cursor-pointer flex items-center gap-1"
                onClick={() => toggleSensor(sensor.id)}
              >
                {getSensorIcon(sensor.type)}
                {sensor.name}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Current Values */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {device.sensors.filter(s => selectedSensors.includes(s.id)).map((sensor, index) => (
          <Card key={sensor.id}>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                {getSensorIcon(sensor.type)}
                <span className="text-sm font-medium">{sensor.name}</span>
              </div>
              <div className="text-2xl font-bold" style={{ color: getSensorColor(index) }}>
                {dataHistory.length > 0 
                  ? dataHistory[dataHistory.length - 1][sensor.id] 
                  : sensor.value
                }
                <span className="text-sm font-normal ml-1">{sensor.unit}</span>
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                Last updated: {new Date(sensor.lastUpdate).toLocaleTimeString()}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Chart */}
      <Card className="flex-1">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">Historical Data</CardTitle>
        </CardHeader>
        <CardContent className="h-full">
          {dataHistory.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dataHistory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="timestamp" 
                  tick={{ fontSize: 12 }}
                  interval="preserveStartEnd"
                />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                {device.sensors
                  .filter(s => selectedSensors.includes(s.id))
                  .map((sensor, index) => (
                    <Line
                      key={sensor.id}
                      type="monotone"
                      dataKey={sensor.id}
                      stroke={getSensorColor(index)}
                      strokeWidth={2}
                      name={`${sensor.name} (${sensor.unit})`}
                      connectNulls={false}
                      dot={{ r: 2 }}
                    />
                  ))
                }
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center">
              <div className="text-center">
                <TrendingUp className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No Data Yet</h3>
                <p className="text-muted-foreground">
                  Start recording to see real-time sensor data visualization
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
