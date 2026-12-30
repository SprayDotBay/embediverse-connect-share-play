import { useEffect, useCallback } from 'react';
import { useWebSocket } from './useWebSocket';
import { useDeviceStore } from '@/stores/deviceStore';
import { toast } from '@/hooks/use-toast';

interface DeviceMessage {
  deviceId: string;
  type: 'status' | 'data' | 'error' | 'gpio' | 'sensor';
  payload: unknown;
}

interface DeviceStatusPayload {
  status: 'connected' | 'disconnected' | 'error';
  batteryLevel?: number;
  signalStrength?: number;
  uptime?: number;
}

interface SensorDataPayload {
  sensorId: string;
  type: 'temperature' | 'humidity' | 'pressure' | 'light' | 'motion';
  value: number;
  unit: string;
  timestamp: string;
}

interface GpioDataPayload {
  pin: number;
  value: number | boolean;
  mode: 'input' | 'output' | 'analog' | 'pwm';
}

export const useRealtimeDevice = (wsUrl?: string) => {
  const { updateDevice, addDevice } = useDeviceStore();
  const {
    isConnected,
    isConnecting,
    error,
    sendMessage,
    subscribe,
    connect,
    disconnect,
  } = useWebSocket(wsUrl || null);

  // Handle device status updates
  const handleDeviceStatus = useCallback((message: DeviceMessage) => {
    const payload = message.payload as DeviceStatusPayload;
    
    updateDevice(message.deviceId, {
      status: payload.status,
      batteryLevel: payload.batteryLevel,
      data: {
        signalStrength: payload.signalStrength,
        uptime: payload.uptime,
        lastStatusUpdate: new Date().toISOString(),
      },
    });

    // Show notification for status changes
    if (payload.status === 'disconnected') {
      toast({
        title: "Device Disconnected",
        description: `Device ${message.deviceId} has disconnected`,
        variant: "destructive",
      });
    } else if (payload.status === 'connected') {
      toast({
        title: "Device Connected",
        description: `Device ${message.deviceId} is now connected`,
      });
    }
  }, [updateDevice]);

  // Handle sensor data updates
  const handleSensorData = useCallback((message: DeviceMessage) => {
    const payload = message.payload as SensorDataPayload;
    
    updateDevice(message.deviceId, {
      data: {
        sensors: {
          [payload.sensorId]: {
            type: payload.type,
            value: payload.value,
            unit: payload.unit,
            timestamp: payload.timestamp,
          },
        },
        lastDataUpdate: new Date().toISOString(),
      },
    });
  }, [updateDevice]);

  // Handle GPIO updates
  const handleGpioData = useCallback((message: DeviceMessage) => {
    const payload = message.payload as GpioDataPayload;
    
    updateDevice(message.deviceId, {
      data: {
        gpio: {
          [payload.pin]: {
            value: payload.value,
            mode: payload.mode,
            timestamp: new Date().toISOString(),
          },
        },
        lastGpioUpdate: new Date().toISOString(),
      },
    });
  }, [updateDevice]);

  // Handle device errors
  const handleDeviceError = useCallback((message: DeviceMessage) => {
    const payload = message.payload as { error: string; code?: number };
    
    updateDevice(message.deviceId, {
      status: 'error',
      data: {
        lastError: payload.error,
        errorCode: payload.code,
        errorTime: new Date().toISOString(),
      },
    });

    toast({
      title: "Device Error",
      description: `Error from ${message.deviceId}: ${payload.error}`,
      variant: "destructive",
    });
  }, [updateDevice]);

  // Subscribe to device messages
  useEffect(() => {
    if (!isConnected) return;

    const unsubscribeDevice = subscribe('device', (payload) => {
      const message = payload as DeviceMessage;
      
      switch (message.type) {
        case 'status':
          handleDeviceStatus(message);
          break;
        case 'data':
          handleSensorData(message);
          break;
        case 'gpio':
          handleGpioData(message);
          break;
        case 'error':
          handleDeviceError(message);
          break;
      }
    });

    return unsubscribeDevice;
  }, [isConnected, subscribe, handleDeviceStatus, handleSensorData, handleGpioData, handleDeviceError]);

  // Send device commands
  const sendDeviceCommand = useCallback((deviceId: string, command: string, params?: unknown) => {
    return sendMessage('device_command', {
      deviceId,
      command,
      params,
      timestamp: new Date().toISOString(),
    });
  }, [sendMessage]);

  // Request device status
  const requestDeviceStatus = useCallback((deviceId: string) => {
    return sendMessage('device_status_request', {
      deviceId,
      timestamp: new Date().toISOString(),
    });
  }, [sendMessage]);

  // Set GPIO pin
  const setGpioPin = useCallback((deviceId: string, pin: number, value: number | boolean) => {
    return sendMessage('gpio_set', {
      deviceId,
      pin,
      value,
      timestamp: new Date().toISOString(),
    });
  }, [sendMessage]);

  // Request sensor reading
  const requestSensorReading = useCallback((deviceId: string, sensorId?: string) => {
    return sendMessage('sensor_read', {
      deviceId,
      sensorId,
      timestamp: new Date().toISOString(),
    });
  }, [sendMessage]);

  return {
    // Connection state
    isConnected,
    isConnecting,
    error,
    
    // Connection control
    connect,
    disconnect,
    
    // Device commands
    sendDeviceCommand,
    requestDeviceStatus,
    setGpioPin,
    requestSensorReading,
  };
};