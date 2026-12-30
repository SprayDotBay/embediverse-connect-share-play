import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area,
  BarChart, 
  Bar,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Clock, 
  Zap, 
  HardDrive,
  Thermometer,
  Wifi,
  AlertTriangle
} from 'lucide-react';

interface PerformanceMetric {
  timestamp: string;
  cpuUsage: number;
  memoryUsage: number;
  temperature: number;
  networkLatency: number;
}

interface DeviceStats {
  totalDevices: number;
  activeDevices: number;
  errors: number;
  uptime: number;
  dataTransferred: number;
}

interface AlertData {
  id: string;
  type: 'critical' | 'warning' | 'info';
  message: string;
  timestamp: Date;
  device: string;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export const AnalyticsDashboard = () => {
  const [performanceData, setPerformanceData] = useState<PerformanceMetric[]>([]);
  const [deviceStats, setDeviceStats] = useState<DeviceStats>({
    totalDevices: 5,
    activeDevices: 3,
    errors: 2,
    uptime: 15678,
    dataTransferred: 2.5
  });
  const [alerts, setAlerts] = useState<AlertData[]>([]);
  const [selectedTimeRange, setSelectedTimeRange] = useState<'1h' | '24h' | '7d' | '30d'>('24h');

  // Generate mock performance data
  useEffect(() => {
    const generatePerformanceData = () => {
      const data = [];
      const now = new Date();
      const points = 20;
      
      for (let i = points - 1; i >= 0; i--) {
        const timestamp = new Date(now.getTime() - (i * 60 * 60 * 1000));
        data.push({
          timestamp: timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          cpuUsage: Math.floor(Math.random() * 40) + 20,
          memoryUsage: Math.floor(Math.random() * 30) + 40,
          temperature: Math.floor(Math.random() * 15) + 25,
          networkLatency: Math.floor(Math.random() * 50) + 10
        });
      }
      return data;
    };

    const generateAlerts = (): AlertData[] => [
      {
        id: '1',
        type: 'critical',
        message: 'ESP32-Device-01 temperature exceeded 85°C',
        timestamp: new Date(Date.now() - 300000),
        device: 'ESP32-Device-01'
      },
      {
        id: '2',
        type: 'warning',
        message: 'High memory usage on ESP32-Device-02',
        timestamp: new Date(Date.now() - 600000),
        device: 'ESP32-Device-02'
      },
      {
        id: '3',
        type: 'info',
        message: 'New device ESP32-Device-03 connected',
        timestamp: new Date(Date.now() - 900000),
        device: 'ESP32-Device-03'
      }
    ];

    setPerformanceData(generatePerformanceData());
    setAlerts(generateAlerts());
  }, [selectedTimeRange]);

  const deviceUtilizationData = [
    { name: 'Active', value: deviceStats.activeDevices, color: '#00C49F' },
    { name: 'Inactive', value: deviceStats.totalDevices - deviceStats.activeDevices, color: '#FF8042' }
  ];

  const errorDistributionData = [
    { name: 'Connection Errors', value: 35 },
    { name: 'Timeout Errors', value: 25 },
    { name: 'Sensor Errors', value: 20 },
    { name: 'Power Issues', value: 15 },
    { name: 'Other', value: 5 }
  ];

  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'critical': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'warning': return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'info': return <Activity className="h-4 w-4 text-blue-500" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const getTrendIcon = (current: number, threshold: number) => {
    if (current > threshold) {
      return <TrendingUp className="h-4 w-4 text-red-500" />;
    }
    return <TrendingDown className="h-4 w-4 text-green-500" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Analytics Dashboard</h2>
          <p className="text-muted-foreground">
            Comprehensive insights into your ESP32 device ecosystem
          </p>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Devices</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{deviceStats.totalDevices}</div>
            <p className="text-xs text-muted-foreground">
              {deviceStats.activeDevices} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Uptime</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatUptime(deviceStats.uptime)}</div>
            <p className="text-xs text-muted-foreground">
              99.2% availability
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Data Transferred</CardTitle>
            <HardDrive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{deviceStats.dataTransferred} GB</div>
            <p className="text-xs text-muted-foreground">
              +12% from last week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{alerts.length}</div>
            <p className="text-xs text-muted-foreground">
              {alerts.filter(a => a.type === 'critical').length} critical
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="performance" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="devices">Devices</TabsTrigger>
          <TabsTrigger value="errors">Errors</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
        </TabsList>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>System Performance</CardTitle>
                <CardDescription>CPU and Memory usage over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="timestamp" />
                    <YAxis />
                    <Tooltip />
                    <Line 
                      type="monotone" 
                      dataKey="cpuUsage" 
                      stroke="#8884d8" 
                      name="CPU %" 
                    />
                    <Line 
                      type="monotone" 
                      dataKey="memoryUsage" 
                      stroke="#82ca9d" 
                      name="Memory %" 
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Temperature & Network</CardTitle>
                <CardDescription>Environmental and connectivity metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="timestamp" />
                    <YAxis />
                    <Tooltip />
                    <Area 
                      type="monotone" 
                      dataKey="temperature" 
                      stackId="1"
                      stroke="#ff7300" 
                      fill="#ff7300" 
                      name="Temperature °C"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="devices" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Device Utilization</CardTitle>
                <CardDescription>Active vs inactive devices</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={deviceUtilizationData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={120}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {deviceUtilizationData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Device Status</CardTitle>
                <CardDescription>Current status of all connected devices</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {['ESP32-Device-01', 'ESP32-Device-02', 'ESP32-Device-03'].map((device, index) => (
                  <div key={device} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">{device}</p>
                      <p className="text-sm text-muted-foreground">
                        {index === 0 ? 'Temperature sensor' : index === 1 ? 'Motion detector' : 'LED controller'}
                      </p>
                    </div>
                    <Badge variant={index < 2 ? 'default' : 'secondary'}>
                      {index < 2 ? 'Online' : 'Offline'}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="errors" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Error Distribution</CardTitle>
              <CardDescription>Types of errors encountered</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={errorDistributionData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Alerts</CardTitle>
              <CardDescription>Latest system alerts and notifications</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {alerts.map((alert) => (
                  <div key={alert.id} className="flex items-start gap-3 p-3 border rounded-lg">
                    {getAlertIcon(alert.type)}
                    <div className="flex-1">
                      <p className="font-medium">{alert.message}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                        <span>{alert.device}</span>
                        <span>•</span>
                        <span>{alert.timestamp.toLocaleString()}</span>
                      </div>
                    </div>
                    <Badge variant={alert.type === 'critical' ? 'destructive' : alert.type === 'warning' ? 'default' : 'secondary'}>
                      {alert.type}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};