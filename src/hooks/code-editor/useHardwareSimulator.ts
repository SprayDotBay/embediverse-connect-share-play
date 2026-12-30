// Hardware-in-the-Loop Testing & Simulation - Project Gandalf Phase 2
import { useState, useCallback, useRef, useEffect } from 'react';
import { toast } from '@/hooks/use-toast';

export interface PinState {
  pin: number;
  mode: 'INPUT' | 'OUTPUT' | 'INPUT_PULLUP' | 'INPUT_PULLDOWN' | 'ANALOG';
  value: number; // 0-1 for digital, 0-4095 for analog
  pwm_value?: number; // 0-255 for PWM
  frequency?: number; // For PWM frequency
}

export interface VirtualDevice {
  id: string;
  name: string;
  type: 'ESP32' | 'ESP32-S3' | 'ESP32-C6' | 'ESP32-H2';
  pins: Map<number, PinState>;
  peripherals: VirtualPeripheral[];
  memory: {
    heap_size: number;
    heap_used: number;
    flash_size: number;
    flash_used: number;
  };
  status: 'running' | 'stopped' | 'error' | 'uploading';
}

export interface VirtualPeripheral {
  id: string;
  name: string;
  type: 'I2C' | 'SPI' | 'UART' | 'ADC' | 'DAC' | 'PWM' | 'TIMER';
  pins: number[];
  config: Record<string, unknown>;
  state: Record<string, unknown>;
}

export interface LogicAnalyzerSample {
  timestamp: number;
  pin: number;
  value: number;
  duration: number;
}

export interface SignalGeneratorConfig {
  pin: number;
  waveform: 'square' | 'sine' | 'triangle' | 'sawtooth' | 'dc';
  frequency: number;
  amplitude: number;
  offset: number;
  duty_cycle?: number; // For square wave
}

export interface TestCase {
  id: string;
  name: string;
  description: string;
  steps: TestStep[];
  expected_results: ExpectedResult[];
  status: 'pending' | 'running' | 'passed' | 'failed';
  execution_time?: number;
}

export interface TestStep {
  type: 'set_pin' | 'read_pin' | 'wait' | 'assert' | 'send_serial' | 'check_output';
  params: Record<string, unknown>;
  description: string;
}

export interface ExpectedResult {
  type: 'pin_state' | 'serial_output' | 'memory_usage' | 'timing';
  condition: string;
  expected: unknown;
  tolerance?: number;
}

const ESP32_PIN_DEFINITIONS = {
  'ESP32': {
    digital_pins: [0, 1, 2, 3, 4, 5, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23, 25, 26, 27, 32, 33],
    analog_pins: [32, 33, 34, 35, 36, 39],
    pwm_pins: [0, 2, 4, 5, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23, 25, 26, 27],
    touch_pins: [0, 2, 4, 12, 13, 14, 15, 27, 32, 33],
    reserved_pins: [6, 7, 8, 9, 10, 11] // Flash SPI
  },
  'ESP32-S3': {
    digital_pins: [...Array(48).keys()].filter(n => ![26, 27, 28, 29, 30, 31].includes(n)),
    analog_pins: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
    pwm_pins: [...Array(45).keys()].filter(n => ![26, 27, 28, 29, 30, 31].includes(n)),
    touch_pins: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14],
    usb_pins: [19, 20],
    camera_pins: [4, 5, 6, 7, 15, 16, 17, 18, 38, 39, 40, 41, 42]
  }
};

export const useHardwareSimulator = () => {
  const [virtualDevice, setVirtualDevice] = useState<VirtualDevice | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [logicAnalyzerData, setLogicAnalyzerData] = useState<LogicAnalyzerSample[]>([]);
  const [signalGenerators, setSignalGenerators] = useState<SignalGeneratorConfig[]>([]);
  const [testCases, setTestCases] = useState<TestCase[]>([]);
  const [runningTests, setRunningTests] = useState<string[]>([]);
  
  const simulationIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const logicAnalyzerRef = useRef<LogicAnalyzerSample[]>([]);

  // Initialize virtual device
  const createVirtualDevice = useCallback((deviceType: VirtualDevice['type'] = 'ESP32') => {
    const pinDefinitions = ESP32_PIN_DEFINITIONS[deviceType] || ESP32_PIN_DEFINITIONS['ESP32'];
    const pins = new Map<number, PinState>();
    
    // Initialize all digital pins
    pinDefinitions.digital_pins.forEach(pin => {
      pins.set(pin, {
        pin,
        mode: 'INPUT',
        value: 0
      });
    });

    const device: VirtualDevice = {
      id: `virtual_${deviceType.toLowerCase()}_${Date.now()}`,
      name: `Virtual ${deviceType}`,
      type: deviceType,
      pins,
      peripherals: [],
      memory: {
        heap_size: deviceType === 'ESP32-S3' ? 512 * 1024 : 320 * 1024,
        heap_used: 64 * 1024,
        flash_size: deviceType === 'ESP32-S3' ? 8 * 1024 * 1024 : 4 * 1024 * 1024,
        flash_used: 1 * 1024 * 1024
      },
      status: 'stopped'
    };

    setVirtualDevice(device);
    
    toast({
      title: "Virtual Device Created",
      description: `${deviceType} simulator initialized with ${pins.size} pins`,
    });

    return device;
  }, []);

  // Start simulation
  const startSimulation = useCallback(() => {
    if (!virtualDevice || isSimulating) return;

    setIsSimulating(true);
    setVirtualDevice(prev => prev ? { ...prev, status: 'running' } : null);

    // Start simulation loop
    simulationIntervalRef.current = setInterval(() => {
      // Simulate pin behavior based on signal generators
      setVirtualDevice(prev => {
        if (!prev) return null;

        const updatedPins = new Map(prev.pins);
        const currentTime = Date.now();

        // Update pins based on signal generators
        signalGenerators.forEach(generator => {
          const pin = updatedPins.get(generator.pin);
          if (!pin) return;

          let value = 0;
          const phase = (currentTime * generator.frequency * 2 * Math.PI) / 1000;

          switch (generator.waveform) {
            case 'square':
              value = Math.sin(phase) > 0 ? generator.amplitude : 0;
              break;
            case 'sine':
              value = (Math.sin(phase) + 1) * generator.amplitude / 2;
              break;
            case 'triangle':
              value = (2 * Math.abs((phase % (2 * Math.PI)) / Math.PI - 1) - 1) * generator.amplitude;
              break;
            case 'dc':
              value = generator.amplitude;
              break;
          }

          value = Math.max(0, Math.min(value + generator.offset, pin.mode === 'ANALOG' ? 4095 : 1));
          
          // Record in logic analyzer if value changed
          if (pin.value !== value) {
            const sample: LogicAnalyzerSample = {
              timestamp: currentTime,
              pin: generator.pin,
              value,
              duration: 0
            };
            
            logicAnalyzerRef.current.push(sample);
            if (logicAnalyzerRef.current.length > 1000) {
              logicAnalyzerRef.current.shift();
            }
          }

          updatedPins.set(generator.pin, { ...pin, value });
        });

        return { ...prev, pins: updatedPins };
      });

      // Update logic analyzer data
      setLogicAnalyzerData([...logicAnalyzerRef.current.slice(-100)]);

    }, 10); // 10ms simulation interval

    toast({
      title: "Simulation Started",
      description: "Virtual device is now running",
    });
  }, [virtualDevice, isSimulating, signalGenerators]);

  // Stop simulation
  const stopSimulation = useCallback(() => {
    if (simulationIntervalRef.current) {
      clearInterval(simulationIntervalRef.current);
      simulationIntervalRef.current = null;
    }

    setIsSimulating(false);
    setVirtualDevice(prev => prev ? { ...prev, status: 'stopped' } : null);

    toast({
      title: "Simulation Stopped",
      description: "Virtual device simulation halted",
    });
  }, []);

  // Set pin mode and value
  const setPinState = useCallback((pin: number, mode: PinState['mode'], value?: number) => {
    setVirtualDevice(prev => {
      if (!prev) return null;

      const updatedPins = new Map(prev.pins);
      const currentPin = updatedPins.get(pin);
      
      if (currentPin) {
        updatedPins.set(pin, {
          ...currentPin,
          mode,
          value: value !== undefined ? value : currentPin.value
        });
      }

      return { ...prev, pins: updatedPins };
    });
  }, []);

  // Add signal generator
  const addSignalGenerator = useCallback((config: SignalGeneratorConfig) => {
    setSignalGenerators(prev => [...prev.filter(sg => sg.pin !== config.pin), config]);
    
    // Set pin to output mode
    setPinState(config.pin, 'OUTPUT', 0);

    toast({
      title: "Signal Generator Added",
      description: `${config.waveform} wave on pin ${config.pin} at ${config.frequency}Hz`,
    });
  }, [setPinState]);

  // Remove signal generator
  const removeSignalGenerator = useCallback((pin: number) => {
    setSignalGenerators(prev => prev.filter(sg => sg.pin !== pin));
    setPinState(pin, 'INPUT', 0);

    toast({
      title: "Signal Generator Removed",
      description: `Pin ${pin} signal generator disabled`,
    });
  }, [setPinState]);

  // Create test case
  const createTestCase = useCallback((testCase: Omit<TestCase, 'id' | 'status'>) => {
    const newTest: TestCase = {
      ...testCase,
      id: `test_${Date.now()}`,
      status: 'pending'
    };

    setTestCases(prev => [...prev, newTest]);

    toast({
      title: "Test Case Created",
      description: `"${testCase.name}" added to test suite`,
    });

    return newTest.id;
  }, []);

  // Run test case
  const runTestCase = useCallback(async (testId: string) => {
    const testCase = testCases.find(t => t.id === testId);
    if (!testCase || !virtualDevice) return false;

    setRunningTests(prev => [...prev, testId]);
    setTestCases(prev => prev.map(t => t.id === testId ? { ...t, status: 'running' as const } : t));

    const startTime = Date.now();
    let testPassed = true;

    try {
      // Execute test steps
      for (const step of testCase.steps) {
        await executeTestStep(step);
      }

      // Validate expected results
      for (const expected of testCase.expected_results) {
        const result = await validateExpectedResult(expected);
        if (!result) {
          testPassed = false;
          break;
        }
      }

      const executionTime = Date.now() - startTime;
      
      setTestCases(prev => prev.map(t => 
        t.id === testId ? { 
          ...t, 
          status: testPassed ? 'passed' : 'failed',
          execution_time: executionTime
        } : t
      ));

      toast({
        title: testPassed ? "Test Passed" : "Test Failed",
        description: `"${testCase.name}" completed in ${executionTime}ms`,
        variant: testPassed ? "default" : "destructive",
      });

    } catch (error) {
      console.error('Test execution error:', error);
      setTestCases(prev => prev.map(t => 
        t.id === testId ? { ...t, status: 'failed' as const } : t
      ));
      
      toast({
        title: "Test Error",
        description: `"${testCase.name}" failed with error`,
        variant: "destructive",
      });
      
      testPassed = false;
    } finally {
      setRunningTests(prev => prev.filter(id => id !== testId));
    }

    return testPassed;
  }, [testCases, virtualDevice]);

  // Execute individual test step
  const executeTestStep = useCallback(async (step: TestStep): Promise<void> => {
    switch (step.type) {
      case 'set_pin':
        setPinState(Number(step.params.pin), step.params.mode as PinState['mode'], Number(step.params.value));
        break;
      case 'wait':
        await new Promise(resolve => setTimeout(resolve, Number(step.params.duration)));
        break;
      case 'send_serial':
        // Simulate serial communication
        console.log(`Serial TX: ${step.params.data}`);
        break;
      // Add more step types as needed
    }
  }, [setPinState]);

  // Validate expected result
  const validateExpectedResult = useCallback(async (expected: ExpectedResult): Promise<boolean> => {
    if (!virtualDevice) return false;

    switch (expected.type) {
      case 'pin_state': {
        const pin = virtualDevice.pins.get(parseInt(expected.condition));
        return pin ? pin.value === expected.expected : false;
      }
      case 'memory_usage': {
        const usage = (virtualDevice.memory.heap_used / virtualDevice.memory.heap_size) * 100;
        return usage <= Number(expected.expected);
      }
      // Add more validation types as needed
      default:
        return true;
    }
  }, [virtualDevice]);

  // Clear logic analyzer data
  const clearLogicAnalyzer = useCallback(() => {
    logicAnalyzerRef.current = [];
    setLogicAnalyzerData([]);
  }, []);

  // Get pin capabilities for selected device type
  const getPinCapabilities = useCallback((pin: number) => {
    if (!virtualDevice) return null;

    const pinDefs = ESP32_PIN_DEFINITIONS[virtualDevice.type];
    if (!pinDefs) return null;

    return {
      digital: pinDefs.digital_pins.includes(pin),
      analog: pinDefs.analog_pins?.includes(pin) || false,
      pwm: pinDefs.pwm_pins?.includes(pin) || false,
      touch: pinDefs.touch_pins?.includes(pin) || false,
      reserved: pinDefs.reserved_pins?.includes(pin) || false
    };
  }, [virtualDevice]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (simulationIntervalRef.current) {
        clearInterval(simulationIntervalRef.current);
      }
    };
  }, []);

  return {
    // State
    virtualDevice,
    isSimulating,
    logicAnalyzerData,
    signalGenerators,
    testCases,
    runningTests,

    // Actions
    createVirtualDevice,
    startSimulation,
    stopSimulation,
    setPinState,
    addSignalGenerator,
    removeSignalGenerator,
    createTestCase,
    runTestCase,
    clearLogicAnalyzer,

    // Utilities
    getPinCapabilities,
    
    // Data
    ESP32_PIN_DEFINITIONS
  };
};