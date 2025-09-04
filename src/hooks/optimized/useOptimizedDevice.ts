import { useCallback, useMemo } from 'react';
import { useDeviceStore, DeviceInfo } from '@/stores/deviceStore';
import { toast } from '@/hooks/use-toast';

export const useOptimizedDevice = () => {
  const {
    devices,
    activeDeviceId,
    serialConnection,
    bleConnection,
    networkConnection,
    addDevice,
    removeDevice,
    updateDevice,
    setActiveDevice,
    updateConnection,
    clearConnections,
  } = useDeviceStore();

  // Get active device with memoization
  const activeDevice = useMemo(() => {
    return activeDeviceId ? devices.find(d => d.id === activeDeviceId) || null : null;
  }, [devices, activeDeviceId]);

  // Connection status helpers
  const isAnyDeviceConnected = useMemo(() => {
    return serialConnection.isConnected || 
           bleConnection.isConnected || 
           networkConnection.isConnected;
  }, [serialConnection.isConnected, bleConnection.isConnected, networkConnection.isConnected]);

  const connectionCount = useMemo(() => {
    return [serialConnection, bleConnection, networkConnection]
      .filter(conn => conn.isConnected).length;
  }, [serialConnection.isConnected, bleConnection.isConnected, networkConnection.isConnected]);

  // Device management actions
  const connectToDevice = useCallback(async (deviceId: string, type: 'serial' | 'ble' | 'network') => {
    const device = devices.find(d => d.id === deviceId);
    if (!device) {
      toast({
        title: "Device Not Found",
        description: "The selected device could not be found.",
        variant: "destructive"
      });
      return false;
    }

    updateConnection(type, { isConnecting: true, error: null });
    
    try {
      // Simulate connection process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const connectedDevice: DeviceInfo = {
        ...device,
        status: 'connected',
        lastSeen: new Date(),
      };
      
      updateDevice(deviceId, { status: 'connected', lastSeen: new Date() });
      updateConnection(type, { 
        isConnected: true, 
        isConnecting: false,
        device: connectedDevice,
        error: null 
      });
      
      setActiveDevice(deviceId);
      
      toast({
        title: "Device Connected",
        description: `Successfully connected to ${device.name}`,
      });
      
      return true;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : "Connection failed";
      updateConnection(type, { 
        isConnecting: false, 
        error: errorMsg 
      });
      updateDevice(deviceId, { status: 'error' });
      
      toast({
        title: "Connection Failed",
        description: errorMsg,
        variant: "destructive"
      });
      
      return false;
    }
  }, [devices, updateConnection, updateDevice, setActiveDevice]);

  const disconnectFromDevice = useCallback(async (deviceId: string, type: 'serial' | 'ble' | 'network') => {
    const device = devices.find(d => d.id === deviceId);
    if (!device) return;

    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      updateDevice(deviceId, { status: 'disconnected' });
      updateConnection(type, {
        isConnected: false,
        device: null,
        error: null
      });
      
      if (activeDeviceId === deviceId) {
        setActiveDevice(null);
      }
      
      toast({
        title: "Device Disconnected",
        description: `Disconnected from ${device.name}`,
      });
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : "Disconnection failed";
      toast({
        title: "Disconnection Failed",
        description: errorMsg,
        variant: "destructive"
      });
    }
  }, [devices, activeDeviceId, updateDevice, updateConnection, setActiveDevice]);

  const sendCommand = useCallback(async (command: string, deviceId?: string) => {
    const targetDeviceId = deviceId || activeDeviceId;
    const device = targetDeviceId ? devices.find(d => d.id === targetDeviceId) : null;
    
    if (!device) {
      toast({
        title: "No Device Selected",
        description: "Please select a device to send commands to.",
        variant: "destructive"
      });
      return false;
    }
    
    if (device.status !== 'connected') {
      toast({
        title: "Device Not Connected",
        description: "The selected device is not connected.",
        variant: "destructive"
      });
      return false;
    }

    try {
      // Simulate command sending
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Update device data to show command was received
      updateDevice(device.id, {
        data: {
          ...device.data,
          lastCommand: command,
          lastCommandTime: new Date().toISOString(),
        }
      });
      
      return true;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : "Command failed";
      toast({
        title: "Command Failed",
        description: errorMsg,
        variant: "destructive"
      });
      return false;
    }
  }, [activeDeviceId, devices, updateDevice]);

  const refreshDevices = useCallback(async () => {
    // Simulate device discovery
    const mockDevices: DeviceInfo[] = [
      {
        id: 'esp32-001',
        name: 'ESP32 DevKit V1',
        type: 'network',
        status: 'disconnected',
        lastSeen: new Date(),
        data: {},
        ipAddress: '192.168.1.100',
        firmwareVersion: '1.0.0',
      },
      {
        id: 'arduino-001', 
        name: 'Arduino Uno',
        type: 'serial',
        status: 'disconnected',
        lastSeen: new Date(),
        data: {},
        port: 'COM3',
      },
    ];

    mockDevices.forEach(device => addDevice(device));
    
    toast({
      title: "Device Scan Complete",
      description: `Found ${mockDevices.length} devices`,
    });
  }, [addDevice]);

  const getDevicesByType = useCallback((type: 'serial' | 'ble' | 'network') => {
    return devices.filter(device => device.type === type);
  }, [devices]);

  const getConnectedDevices = useCallback(() => {
    return devices.filter(device => device.status === 'connected');
  }, [devices]);

  return {
    // State
    devices,
    activeDevice,
    activeDeviceId,
    serialConnection,
    bleConnection,
    networkConnection,
    isAnyDeviceConnected,
    connectionCount,
    
    // Actions
    connectToDevice,
    disconnectFromDevice,
    sendCommand,
    refreshDevices,
    setActiveDevice,
    removeDevice,
    clearConnections,
    
    // Helpers
    getDevicesByType,
    getConnectedDevices,
  };
};