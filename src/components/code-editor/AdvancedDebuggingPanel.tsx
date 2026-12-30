// Advanced Debugging Panel - Project Gandalf Phase 2
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { 
  Activity, 
  AlertTriangle, 
  Battery, 
  Cpu, 
  MemoryStick, 
  Pause, 
  Play, 
  TrendingUp, 
  Thermometer,
  Zap,
  Eye
} from 'lucide-react';
import { useAdvancedDebugging, type MemoryUsage, type PerformanceMetrics, type RTOSTask } from '@/hooks/code-editor/useAdvancedDebugging';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

interface AdvancedDebuggingPanelProps {
  isConnected?: boolean;
}

export const AdvancedDebuggingPanel: React.FC<AdvancedDebuggingPanelProps> = ({
  isConnected = false
}) => {
  const {
    memoryUsage,
    performanceMetrics,
    rtosTasksMonitor,
    stackWarnings,
    powerAnalysis,
    isMonitoring,
    startMonitoring,
    stopMonitoring,
    analyzeHeapFragmentation,
    generatePerformanceReport,
    estimateBatteryLife,
    getMemoryHistory,
    getPerformanceHistory
  } = useAdvancedDebugging();

  const [memoryHistory, setMemoryHistory] = useState<MemoryUsage[]>([]);
  const [performanceHistory, setPerformanceHistory] = useState<PerformanceMetrics[]>([]);

  useEffect(() => {
    if (isMonitoring) {
      const interval = setInterval(() => {
        setMemoryHistory(getMemoryHistory());
        setPerformanceHistory(getPerformanceHistory());
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [isMonitoring, getMemoryHistory, getPerformanceHistory]);

  const handleToggleMonitoring = () => {
    if (isMonitoring) {
      stopMonitoring();
    } else {
      startMonitoring(1000); // 1 second interval
    }
  };

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const getMemoryChartData = () => {
    return memoryHistory.map((usage, index) => ({
      time: index,
      used: usage.heap_used / 1024, // Convert to KB
      free: usage.heap_free / 1024,
      fragmentation: usage.heap_fragmentation
    }));
  };

  const getCpuChartData = () => {
    return performanceHistory.map((metrics, index) => ({
      time: index,
      cpu_usage: metrics.cpu_usage,
      temperature: metrics.temperature,
      power: metrics.power_consumption
    }));
  };

  const heapAnalysis = memoryUsage ? analyzeHeapFragmentation(memoryUsage) : null;
  const performanceReport = generatePerformanceReport();
  const batteryEstimate = powerAnalysis ? estimateBatteryLife(powerAnalysis, 2000) : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Eye className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Advanced Debugging</h2>
          <Badge variant="secondary">Gandalf Phase 2</Badge>
        </div>
        
        <div className="flex items-center gap-2">
          <Badge variant={isConnected ? "default" : "secondary"}>
            {isConnected ? "Connected" : "Disconnected"}
          </Badge>
          <Button
            onClick={handleToggleMonitoring}
            disabled={!isConnected}
            variant={isMonitoring ? "destructive" : "default"}
            size="sm"
          >
            {isMonitoring ? (
              <>
                <Pause className="h-4 w-4 mr-1" />
                Stop
              </>
            ) : (
              <>
                <Play className="h-4 w-4 mr-1" />
                Start
              </>
            )}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="memory">Memory</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="tasks">RTOS Tasks</TabsTrigger>
          <TabsTrigger value="power">Power</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <MemoryStick className="h-4 w-4 text-blue-500" />
                  <span className="text-sm font-medium">Heap Usage</span>
                </div>
                {memoryUsage ? (
                  <div className="mt-2">
                    <div className="text-2xl font-bold">
                      {Math.round((memoryUsage.heap_used / memoryUsage.heap_size) * 100)}%
                    </div>
                    <Progress 
                      value={(memoryUsage.heap_used / memoryUsage.heap_size) * 100} 
                      className="mt-1" 
                    />
                    <div className="text-xs text-muted-foreground mt-1">
                      {formatBytes(memoryUsage.heap_used)} / {formatBytes(memoryUsage.heap_size)}
                    </div>
                  </div>
                ) : (
                  <div className="text-sm text-muted-foreground mt-2">No data</div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-green-500" />
                  <span className="text-sm font-medium">CPU Usage</span>
                </div>
                {performanceMetrics ? (
                  <div className="mt-2">
                    <div className="text-2xl font-bold">{performanceMetrics.cpu_usage}%</div>
                    <Progress value={performanceMetrics.cpu_usage} className="mt-1" />
                    <div className="text-xs text-muted-foreground mt-1">
                      {performanceMetrics.cpu_frequency}MHz
                    </div>
                  </div>
                ) : (
                  <div className="text-sm text-muted-foreground mt-2">No data</div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Thermometer className="h-4 w-4 text-red-500" />
                  <span className="text-sm font-medium">Temperature</span>
                </div>
                {performanceMetrics ? (
                  <div className="mt-2">
                    <div className="text-2xl font-bold">{performanceMetrics.temperature}°C</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {performanceMetrics.temperature > 80 ? 'High' : 
                       performanceMetrics.temperature > 60 ? 'Normal' : 'Cool'}
                    </div>
                  </div>
                ) : (
                  <div className="text-sm text-muted-foreground mt-2">No data</div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Battery className="h-4 w-4 text-yellow-500" />
                  <span className="text-sm font-medium">Power</span>
                </div>
                {powerAnalysis ? (
                  <div className="mt-2">
                    <div className="text-2xl font-bold">{powerAnalysis.current_ma}mA</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {powerAnalysis.power_mw.toFixed(1)}mW
                    </div>
                  </div>
                ) : (
                  <div className="text-sm text-muted-foreground mt-2">No data</div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Performance Report */}
          {performanceReport.bottlenecks.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-500" />
                  Performance Issues
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {performanceReport.bottlenecks.map((bottleneck, index) => (
                    <div key={index} className="flex items-center gap-2 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded">
                      <AlertTriangle className="h-4 w-4 text-yellow-500" />
                      <span className="text-sm">{bottleneck}</span>
                    </div>
                  ))}
                </div>
                {performanceReport.optimizations.length > 0 && (
                  <div className="mt-4">
                    <h4 className="text-sm font-medium mb-2">Recommendations:</h4>
                    <ul className="space-y-1">
                      {performanceReport.optimizations.map((optimization, index) => (
                        <li key={index} className="text-sm text-muted-foreground flex items-center gap-2">
                          <TrendingUp className="h-3 w-3" />
                          {optimization}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="memory" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Memory Usage Over Time</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={getMemoryChartData()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip formatter={(value: number) => `${value.toFixed(1)} KB`} />
                    <Area type="monotone" dataKey="used" stackId="1" stroke="#8884d8" fill="#8884d8" />
                    <Area type="monotone" dataKey="free" stackId="1" stroke="#82ca9d" fill="#82ca9d" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Heap Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                {heapAnalysis ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Badge variant={
                        heapAnalysis.fragmentation_level === 'critical' ? 'destructive' :
                        heapAnalysis.fragmentation_level === 'high' ? 'default' : 'secondary'
                      }>
                        {heapAnalysis.fragmentation_level.toUpperCase()}
                      </Badge>
                      <span className="text-sm">Fragmentation Level</span>
                    </div>
                    <div className="space-y-2">
                      {heapAnalysis.recommendations.map((rec, index) => (
                        <div key={index} className="text-sm text-muted-foreground">
                          • {rec}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-muted-foreground">No memory data available</div>
                )}
              </CardContent>
            </Card>
          </div>

          {memoryUsage && (
            <Card>
              <CardHeader>
                <CardTitle>Detailed Memory Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <div className="text-muted-foreground">Heap Size</div>
                    <div className="font-mono">{formatBytes(memoryUsage.heap_size)}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Heap Free</div>
                    <div className="font-mono">{formatBytes(memoryUsage.heap_free)}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Largest Block</div>
                    <div className="font-mono">{formatBytes(memoryUsage.heap_largest_free_block)}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Fragmentation</div>
                    <div className="font-mono">{memoryUsage.heap_fragmentation}%</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">PSRAM Size</div>
                    <div className="font-mono">{formatBytes(memoryUsage.psram_size)}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">PSRAM Free</div>
                    <div className="font-mono">{formatBytes(memoryUsage.psram_free)}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">PSRAM Used</div>
                    <div className="font-mono">{formatBytes(memoryUsage.psram_used)}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Stack HWM</div>
                    <div className="font-mono">{memoryUsage.stack_high_water_mark}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Performance Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={getCpuChartData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="cpu_usage" stroke="#8884d8" name="CPU Usage %" />
                  <Line type="monotone" dataKey="temperature" stroke="#82ca9d" name="Temperature °C" />
                  <Line type="monotone" dataKey="power" stroke="#ffc658" name="Power mW" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Performance Score</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="text-4xl font-bold text-primary">
                  {performanceReport.score}
                </div>
                <div className="flex-1">
                  <Progress value={performanceReport.score} className="mb-2" />
                  <div className="text-sm text-muted-foreground">
                    {performanceReport.score >= 80 ? 'Excellent' :
                     performanceReport.score >= 60 ? 'Good' :
                     performanceReport.score >= 40 ? 'Fair' : 'Poor'} performance
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tasks" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>FreeRTOS Tasks Monitor</CardTitle>
              <CardDescription>Real-time task information and stack usage</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-64">
                <div className="space-y-2">
                  {rtosTasksMonitor.map((task, index) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{task.name}</span>
                          <Badge variant={task.state === 'Running' ? 'default' : 'secondary'}>
                            {task.state}
                          </Badge>
                          <Badge variant="outline">P{task.priority}</Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {task.cpu_usage.toFixed(1)}% CPU
                        </div>
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span>Stack Usage</span>
                          <span>
                            {task.stack_size - task.stack_high_water_mark} / {task.stack_size} bytes
                          </span>
                        </div>
                        <Progress 
                          value={((task.stack_size - task.stack_high_water_mark) / task.stack_size) * 100}
                          className="h-2"
                        />
                        {task.stack_high_water_mark < 256 && (
                          <div className="flex items-center gap-1 text-xs text-yellow-600 dark:text-yellow-400">
                            <AlertTriangle className="h-3 w-3" />
                            Low stack space warning
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {stackWarnings.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-500" />
                  Stack Overflow Warnings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {stackWarnings.slice(0, 5).map((warning, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-red-50 dark:bg-red-900/20 rounded">
                      <div>
                        <span className="font-medium">{warning.task_name}</span>
                        <div className="text-xs text-muted-foreground">
                          {warning.available_stack} bytes remaining
                        </div>
                      </div>
                      <Badge variant={
                        warning.severity === 'critical' ? 'destructive' :
                        warning.severity === 'high' ? 'default' : 'secondary'
                      }>
                        {warning.severity}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="power" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Power Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              {powerAnalysis ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <div className="text-sm text-muted-foreground">Current Draw</div>
                    <div className="text-2xl font-bold">{powerAnalysis.current_ma}mA</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Voltage</div>
                    <div className="text-2xl font-bold">{powerAnalysis.voltage_v.toFixed(2)}V</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Power</div>
                    <div className="text-2xl font-bold">{powerAnalysis.power_mw.toFixed(1)}mW</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Mode</div>
                    <Badge variant="outline">{powerAnalysis.power_mode}</Badge>
                  </div>
                </div>
              ) : (
                <div className="text-muted-foreground">No power data available</div>
              )}
            </CardContent>
          </Card>

          {batteryEstimate && (
            <Card>
              <CardHeader>
                <CardTitle>Battery Life Estimation</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="text-sm text-muted-foreground">Estimated Runtime (2000mAh)</div>
                    <div className="text-3xl font-bold text-green-600">
                      {batteryEstimate.estimated_hours.toFixed(1)} hours
                    </div>
                  </div>
                  <Separator />
                  <div>
                    <h4 className="font-medium mb-2">Power Optimization Tips:</h4>
                    <ul className="space-y-1">
                      {batteryEstimate.recommendations.map((rec, index) => (
                        <li key={index} className="text-sm text-muted-foreground flex items-center gap-2">
                          <Zap className="h-3 w-3" />
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};