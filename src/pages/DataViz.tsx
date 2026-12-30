
import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Download, RefreshCw } from "lucide-react";
import { EnhancedSensorCard } from "@/components/data-viz/EnhancedSensorCard";
import { DataControlPanel } from "@/components/data-viz/DataControlPanel";
import { ChartsTabs } from "@/components/data-viz/ChartsTabs";
import { RawDataStream } from "@/components/data-viz/RawDataStream";
import { RealTimeDataVisualizer } from "@/components/device-control/RealTimeDataVisualizer";
import { useSerialPort } from "@/hooks/useSerialPort";
import { useDeviceContext } from "@/contexts/DeviceContext";
import { 
  generateTimeSeriesData,
  sensorStatusData
} from "@/utils/chartDataGenerators";

const DataViz = () => {
  const [timeSeriesData, setTimeSeriesData] = useState(generateTimeSeriesData(30));
  const [isPlaying, setIsPlaying] = useState(true);
  const [updateInterval, setUpdateInterval] = useState(5000);
  const [viewMode, setViewMode] = useState<"cards" | "charts" | "hybrid" | "realtime">("hybrid");
  const serialPort = useSerialPort();
  const { devices, activeDevice } = useDeviceContext();

  // Enhanced sensor data with priority and trends
  const [enhancedSensorData] = useState([
    { ...sensorStatusData[0], trend: "up" as const, isPriority: true, lastUpdate: "2 seconds ago" },
    { ...sensorStatusData[1], trend: "stable" as const, isPriority: false, lastUpdate: "3 seconds ago" },
    { ...sensorStatusData[2], trend: "down" as const, isPriority: true, lastUpdate: "1 second ago" },
  ]);

  // Data update logic
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setTimeSeriesData(generateTimeSeriesData(30));
    }, updateInterval);

    return () => clearInterval(interval);
  }, [isPlaying, updateInterval]);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleRefresh = () => {
    setTimeSeriesData(generateTimeSeriesData(30));
  };

  const handleExport = () => {
    const csvData = timeSeriesData.map(row => 
      `${row.time},${row.temperature},${row.humidity},${row.pressure}`
    ).join('\n');
    
    const blob = new Blob([`Time,Temperature,Humidity,Pressure\n${csvData}`], 
      { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sensor_data.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container py-8 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight gruvbox-heading">Data Visualization</h1>
          <p className="text-muted-foreground mt-1">
            Monitor and analyze your ESP32 sensor data in real-time
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Export Data
          </Button>
          <Button onClick={handleRefresh}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      <DataControlPanel
        isPlaying={isPlaying}
        onPlayPause={handlePlayPause}
        onRefresh={handleRefresh}
        onExport={handleExport}
        deviceConnected={serialPort.isConnected || devices.length > 0}
        updateInterval={updateInterval}
        onUpdateIntervalChange={setUpdateInterval}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
      />

      {(viewMode === "cards" || viewMode === "hybrid") && (
        <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {enhancedSensorData.map((sensor) => (
            <EnhancedSensorCard 
              key={sensor.id}
              id={sensor.id}
              name={sensor.name}
              value={sensor.value}
              unit={sensor.unit}
              status={sensor.status}
              min={sensor.min}
              max={sensor.max}
              trend={sensor.trend}
              isPriority={sensor.isPriority}
              lastUpdate={sensor.lastUpdate}
              deviceConnected={serialPort.isConnected}
            />
          ))}
        </div>
      )}

      {(viewMode === "charts" || viewMode === "hybrid") && (
        <ChartsTabs timeSeriesData={timeSeriesData} />
      )}

      {viewMode === "realtime" && activeDevice && (
        <RealTimeDataVisualizer 
          device={{
            id: activeDevice.id,
            name: activeDevice.name,
            type: 'esp32' as const,
            status: 'connected' as const,
            connectionType: activeDevice.type === 'ble' ? 'bluetooth' : activeDevice.type === 'serial' ? 'serial' : 'wifi',
            lastSeen: new Date(),
            capabilities: ['gpio', 'sensors', 'actuators'],
            sensors: [],
            actuators: [],
            health: { 
              temperature: 25,
              cpuUsage: 15,
              memoryUsage: 45,
              uptime: 3600,
              freeHeap: 150000,
              alerts: []
            }
          }}
        />
      )}

      <RawDataStream data={timeSeriesData} />
    </div>
  );
};

export default DataViz;
