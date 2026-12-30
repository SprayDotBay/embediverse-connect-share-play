// Advanced Debugging & Profiling Hook - Project Gandalf Phase 2
import { useState, useCallback, useRef, useEffect } from 'react';
import { toast } from '@/hooks/use-toast';

export interface MemoryUsage {
  heap_size: number;
  heap_free: number;
  heap_used: number;
  heap_largest_free_block: number;
  heap_fragmentation: number;
  psram_size: number;
  psram_free: number;
  psram_used: number;
  stack_high_water_mark: number;
}

export interface PerformanceMetrics {
  cpu_frequency: number;
  cpu_usage: number;
  task_count: number;
  free_rtos_ticks: number;
  uptime: number;
  wifi_rssi?: number;
  power_consumption: number;
  temperature: number;
}

export interface RTOSTask {
  name: string;
  handle: string;
  priority: number;
  state: 'Running' | 'Ready' | 'Blocked' | 'Suspended' | 'Deleted';
  stack_high_water_mark: number;
  stack_size: number;
  cpu_usage: number;
  run_time: number;
}

export interface StackOverflowWarning {
  task_name: string;
  available_stack: number;
  stack_size: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: number;
}

export interface PowerAnalysis {
  current_ma: number;
  voltage_v: number;
  power_mw: number;
  battery_percentage?: number;
  estimated_runtime_hours?: number;
  power_mode: 'active' | 'light_sleep' | 'deep_sleep' | 'hibernation';
  wake_sources: string[];
}

const MOCK_RTOS_TASKS: RTOSTask[] = [
  {
    name: 'IDLE',
    handle: '0x3ffb1234',
    priority: 0,
    state: 'Ready',
    stack_high_water_mark: 768,
    stack_size: 1024,
    cpu_usage: 95.2,
    run_time: 45234
  },
  {
    name: 'main',
    handle: '0x3ffb5678',
    priority: 1,
    state: 'Running',
    stack_high_water_mark: 2048,
    stack_size: 4096,
    cpu_usage: 2.1,
    run_time: 1234
  },
  {
    name: 'wifi',
    handle: '0x3ffb9abc',
    priority: 23,
    state: 'Blocked',
    stack_high_water_mark: 1536,
    stack_size: 2048,
    cpu_usage: 1.8,
    run_time: 567
  },
  {
    name: 'mqtt_task',
    handle: '0x3ffbdef0',
    priority: 5,
    state: 'Blocked',
    stack_high_water_mark: 1200,
    stack_size: 2048,
    cpu_usage: 0.7,
    run_time: 234
  }
];

export const useAdvancedDebugging = () => {
  const [memoryUsage, setMemoryUsage] = useState<MemoryUsage | null>(null);
  const [performanceMetrics, setPerformanceMetrics] = useState<PerformanceMetrics | null>(null);
  const [rtosTasksMonitor, setRtosTasksMonitor] = useState<RTOSTask[]>([]);
  const [stackWarnings, setStackWarnings] = useState<StackOverflowWarning[]>([]);
  const [powerAnalysis, setPowerAnalysis] = useState<PowerAnalysis | null>(null);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [monitoringInterval, setMonitoringInterval] = useState<NodeJS.Timeout | null>(null);
  
  const memoryHistoryRef = useRef<MemoryUsage[]>([]);
  const performanceHistoryRef = useRef<PerformanceMetrics[]>([]);

  // Start real-time monitoring
  const startMonitoring = useCallback((intervalMs: number = 1000) => {
    if (isMonitoring) return;
    
    setIsMonitoring(true);
    
    const interval = setInterval(() => {
      // Simulate fetching data from device
      const newMemoryUsage = generateMockMemoryUsage();
      const newPerformanceMetrics = generateMockPerformanceMetrics();
      const newRtosTasksData = generateMockRtosTasksData();
      const newPowerAnalysis = generateMockPowerAnalysis();
      
      setMemoryUsage(newMemoryUsage);
      setPerformanceMetrics(newPerformanceMetrics);
      setRtosTasksMonitor(newRtosTasksData);
      setPowerAnalysis(newPowerAnalysis);
      
      // Keep history for visualization
      memoryHistoryRef.current.push(newMemoryUsage);
      performanceHistoryRef.current.push(newPerformanceMetrics);
      
      // Keep only last 100 entries
      if (memoryHistoryRef.current.length > 100) {
        memoryHistoryRef.current.shift();
      }
      if (performanceHistoryRef.current.length > 100) {
        performanceHistoryRef.current.shift();
      }
      
      // Check for stack overflow warnings
      checkStackOverflow(newRtosTasksData);
      
    }, intervalMs);
    
    setMonitoringInterval(interval);
    
    toast({
      title: "Monitoring Started",
      description: `Real-time debugging active (${intervalMs}ms interval)`,
    });
  }, [isMonitoring]);

  // Stop monitoring
  const stopMonitoring = useCallback(() => {
    if (monitoringInterval) {
      clearInterval(monitoringInterval);
      setMonitoringInterval(null);
    }
    setIsMonitoring(false);
    
    toast({
      title: "Monitoring Stopped",
      description: "Real-time debugging disabled",
    });
  }, [monitoringInterval]);

  // Memory heap analyzer
  const analyzeHeapFragmentation = useCallback((usage: MemoryUsage): {
    fragmentation_level: 'low' | 'medium' | 'high' | 'critical';
    recommendations: string[];
  } => {
    const fragmentation = usage.heap_fragmentation;
    
    let level: 'low' | 'medium' | 'high' | 'critical';
    const recommendations: string[] = [];
    
    if (fragmentation < 10) {
      level = 'low';
      recommendations.push('Heap fragmentation is healthy');
    } else if (fragmentation < 25) {
      level = 'medium';
      recommendations.push('Consider using memory pools for frequent allocations');
      recommendations.push('Avoid frequent malloc/free operations');
    } else if (fragmentation < 50) {
      level = 'high';
      recommendations.push('High fragmentation detected - review memory allocation patterns');
      recommendations.push('Consider using PSRAM for large buffers');
      recommendations.push('Implement custom memory allocator');
    } else {
      level = 'critical';
      recommendations.push('CRITICAL: Severe heap fragmentation');
      recommendations.push('Immediate action required - reboot may be necessary');
      recommendations.push('Review all dynamic memory allocations');
    }
    
    return { fragmentation_level: level, recommendations };
  }, []);

  // Performance profiler
  const generatePerformanceReport = useCallback((): {
    bottlenecks: string[];
    optimizations: string[];
    score: number;
  } => {
    if (!performanceMetrics) {
      return { bottlenecks: [], optimizations: [], score: 0 };
    }
    
    const bottlenecks: string[] = [];
    const optimizations: string[] = [];
    let score = 100;
    
    // CPU usage analysis
    if (performanceMetrics.cpu_usage > 80) {
      bottlenecks.push('High CPU usage detected');
      optimizations.push('Profile CPU-intensive functions');
      optimizations.push('Consider task prioritization');
      score -= 20;
    }
    
    // Task count analysis
    if (performanceMetrics.task_count > 10) {
      bottlenecks.push('High number of FreeRTOS tasks');
      optimizations.push('Consolidate similar tasks');
      optimizations.push('Review task priorities');
      score -= 10;
    }
    
    // WiFi signal analysis
    if (performanceMetrics.wifi_rssi && performanceMetrics.wifi_rssi < -70) {
      bottlenecks.push('Weak WiFi signal affecting performance');
      optimizations.push('Improve antenna positioning');
      optimizations.push('Consider WiFi power management');
      score -= 15;
    }
    
    // Temperature analysis
    if (performanceMetrics.temperature > 80) {
      bottlenecks.push('High operating temperature');
      optimizations.push('Improve cooling/ventilation');
      optimizations.push('Reduce CPU frequency if possible');
      score -= 25;
    }
    
    return { bottlenecks, optimizations, score: Math.max(0, score) };
  }, [performanceMetrics]);

  // Stack overflow detection
  const checkStackOverflow = useCallback((tasks: RTOSTask[]) => {
    const newWarnings: StackOverflowWarning[] = [];
    
    tasks.forEach(task => {
      const availableStack = task.stack_high_water_mark;
      const stackUsage = ((task.stack_size - availableStack) / task.stack_size) * 100;
      
      let severity: 'low' | 'medium' | 'high' | 'critical';
      
      if (stackUsage > 90) {
        severity = 'critical';
      } else if (stackUsage > 80) {
        severity = 'high';
      } else if (stackUsage > 70) {
        severity = 'medium';
      } else {
        severity = 'low';
      }
      
      if (stackUsage > 70) {
        newWarnings.push({
          task_name: task.name,
          available_stack: availableStack,
          stack_size: task.stack_size,
          severity,
          timestamp: Date.now()
        });
      }
    });
    
    if (newWarnings.length > 0) {
      setStackWarnings(prev => [...prev, ...newWarnings].slice(-20)); // Keep last 20 warnings
      
      const criticalWarnings = newWarnings.filter(w => w.severity === 'critical');
      if (criticalWarnings.length > 0) {
        toast({
          title: "Critical Stack Overflow Warning",
          description: `${criticalWarnings.length} task(s) near stack overflow`,
          variant: "destructive",
        });
      }
    }
  }, []);

  // Power consumption estimator
  const estimateBatteryLife = useCallback((
    powerAnalysis: PowerAnalysis,
    batteryCapacityMah: number
  ): {
    estimated_hours: number;
    recommendations: string[];
  } => {
    const currentDraw = powerAnalysis.current_ma;
    const estimatedHours = batteryCapacityMah / currentDraw;
    
    const recommendations: string[] = [];
    
    if (currentDraw > 100) {
      recommendations.push('High power consumption - consider deep sleep modes');
      recommendations.push('Reduce WiFi transmission frequency');
      recommendations.push('Lower CPU frequency when possible');
    } else if (currentDraw > 50) {
      recommendations.push('Moderate power usage - optimize for battery life');
      recommendations.push('Use light sleep during idle periods');
    } else {
      recommendations.push('Good power efficiency');
      recommendations.push('Consider solar charging for extended operation');
    }
    
    return { estimated_hours: estimatedHours, recommendations };
  }, []);

  // Get memory history for visualization
  const getMemoryHistory = useCallback(() => {
    return memoryHistoryRef.current;
  }, []);

  // Get performance history for visualization
  const getPerformanceHistory = useCallback(() => {
    return performanceHistoryRef.current;
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (monitoringInterval) {
        clearInterval(monitoringInterval);
      }
    };
  }, [monitoringInterval]);

  return {
    // State
    memoryUsage,
    performanceMetrics,
    rtosTasksMonitor,
    stackWarnings,
    powerAnalysis,
    isMonitoring,
    
    // Actions
    startMonitoring,
    stopMonitoring,
    analyzeHeapFragmentation,
    generatePerformanceReport,
    estimateBatteryLife,
    
    // Data access
    getMemoryHistory,
    getPerformanceHistory
  };
};

// Mock data generators for simulation
function generateMockMemoryUsage(): MemoryUsage {
  const heapSize = 327680; // 320KB
  const heapUsed = Math.floor(Math.random() * 200000) + 50000;
  const heapFree = heapSize - heapUsed;
  
  return {
    heap_size: heapSize,
    heap_free: heapFree,
    heap_used: heapUsed,
    heap_largest_free_block: Math.floor(heapFree * (0.3 + Math.random() * 0.4)),
    heap_fragmentation: Math.floor(Math.random() * 30),
    psram_size: 8388608, // 8MB
    psram_free: Math.floor(Math.random() * 6000000) + 2000000,
    psram_used: Math.floor(Math.random() * 2000000),
    stack_high_water_mark: Math.floor(Math.random() * 2048) + 512
  };
}

function generateMockPerformanceMetrics(): PerformanceMetrics {
  return {
    cpu_frequency: 240,
    cpu_usage: Math.floor(Math.random() * 30) + 5,
    task_count: Math.floor(Math.random() * 8) + 4,
    free_rtos_ticks: Math.floor(Math.random() * 1000000),
    uptime: Math.floor(Date.now() / 1000),
    wifi_rssi: -Math.floor(Math.random() * 40) - 30,
    power_consumption: Math.floor(Math.random() * 200) + 50,
    temperature: Math.floor(Math.random() * 20) + 45
  };
}

function generateMockRtosTasksData(): RTOSTask[] {
  return MOCK_RTOS_TASKS.map(task => ({
    ...task,
    cpu_usage: task.name === 'IDLE' ? 
      Math.random() * 10 + 90 : 
      Math.random() * 5,
    stack_high_water_mark: Math.floor(Math.random() * (task.stack_size * 0.5)) + (task.stack_size * 0.2)
  }));
}

function generateMockPowerAnalysis(): PowerAnalysis {
  const current = Math.floor(Math.random() * 150) + 30;
  const voltage = 3.3 + (Math.random() * 0.4 - 0.2);
  
  return {
    current_ma: current,
    voltage_v: voltage,
    power_mw: current * voltage,
    battery_percentage: Math.floor(Math.random() * 100),
    estimated_runtime_hours: Math.floor((2000 / current) * 10) / 10,
    power_mode: 'active',
    wake_sources: ['gpio', 'timer']
  };
}
