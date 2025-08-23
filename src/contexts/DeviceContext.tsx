import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useSerialPort } from '@/hooks/useSerialPort';
import { useBleDevice } from '@/hooks/useBleDevice';

interface DeviceInfo {
  id: string;
  name: string;
  type: 'serial' | 'ble' | 'network';
  status: 'connected' | 'disconnected' | 'connecting';
  lastSeen: Date;
  data: Record<string, any>;
}

interface DeviceContextType {
  devices: DeviceInfo[];
  activeDevice: DeviceInfo | null;
  serialConnection: ReturnType<typeof useSerialPort>;
  bleConnection: ReturnType<typeof useBleDevice>;
  connectDevice: (deviceId: string, type: 'serial' | 'ble') => Promise<void>;
  disconnectDevice: (deviceId: string) => Promise<void>;
  sendCommand: (deviceId: string, command: string) => Promise<void>;
  updateDeviceData: (deviceId: string, data: Record<string, any>) => void;
}

const DeviceContext = createContext<DeviceContextType | null>(null);

export const DeviceProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [devices, setDevices] = useState<DeviceInfo[]>([]);
  const [activeDevice, setActiveDevice] = useState<DeviceInfo | null>(null);
  
  const serialConnection = useSerialPort();
  const bleConnection = useBleDevice();

  // Update device list when connections change
  useEffect(() => {
    const updatedDevices: DeviceInfo[] = [];

    // Add serial device if connected
    if (serialConnection.isConnected) {
      updatedDevices.push({
        id: 'serial-device',
        name: 'ESP32 Serial Device',
        type: 'serial',
        status: 'connected',
        lastSeen: new Date(),
        data: {}
      });
    }

    // Add BLE device if connected
    if (bleConnection.isConnected && bleConnection.device) {
      updatedDevices.push({
        id: `ble-${bleConnection.device.id}`,
        name: bleConnection.device.name || 'ESP32 BLE Device',
        type: 'ble',
        status: 'connected',
        lastSeen: new Date(),
        data: bleConnection.deviceInfo || {}
      });
    }

    setDevices(updatedDevices);

    // Set active device to the first connected device
    if (updatedDevices.length > 0 && !activeDevice) {
      setActiveDevice(updatedDevices[0]);
    } else if (updatedDevices.length === 0) {
      setActiveDevice(null);
    }
  }, [
    serialConnection.isConnected,
    bleConnection.isConnected,
    bleConnection.device,
    bleConnection.deviceInfo,
    activeDevice
  ]);

  const connectDevice = async (deviceId: string, type: 'serial' | 'ble') => {
    try {
      if (type === 'serial') {
        await serialConnection.connect();
      } else if (type === 'ble') {
        const bleDeviceId = deviceId.replace('ble-', '');
        await bleConnection.connect(bleDeviceId);
      }
    } catch (error) {
      console.error(`Failed to connect to ${type} device:`, error);
      throw error;
    }
  };

  const disconnectDevice = async (deviceId: string) => {
    const device = devices.find(d => d.id === deviceId);
    if (!device) return;

    try {
      if (device.type === 'serial') {
        await serialConnection.disconnect();
      } else if (device.type === 'ble') {
        await bleConnection.disconnect();
      }

      // Remove from active device if it was the disconnected one
      if (activeDevice?.id === deviceId) {
        setActiveDevice(null);
      }
    } catch (error) {
      console.error(`Failed to disconnect from ${device.type} device:`, error);
      throw error;
    }
  };

  const sendCommand = async (deviceId: string, command: string) => {
    const device = devices.find(d => d.id === deviceId);
    if (!device || device.status !== 'connected') {
      throw new Error('Device not connected');
    }

    try {
      if (device.type === 'serial') {
        await serialConnection.writeData(command);
      } else if (device.type === 'ble') {
        await bleConnection.writeData(command);
      }
    } catch (error) {
      console.error(`Failed to send command to ${device.type} device:`, error);
      throw error;
    }
  };

  const updateDeviceData = (deviceId: string, data: Record<string, any>) => {
    setDevices(prev => prev.map(device => 
      device.id === deviceId 
        ? { 
            ...device, 
            data: { ...device.data, ...data },
            lastSeen: new Date()
          }
        : device
    ));

    // Update active device data if it matches
    if (activeDevice?.id === deviceId) {
      setActiveDevice(prev => prev ? {
        ...prev,
        data: { ...prev.data, ...data },
        lastSeen: new Date()
      } : null);
    }
  };

  return (
    <DeviceContext.Provider
      value={{
        devices,
        activeDevice,
        serialConnection,
        bleConnection,
        connectDevice,
        disconnectDevice,
        sendCommand,
        updateDeviceData
      }}
    >
      {children}
    </DeviceContext.Provider>
  );
};

export const useDeviceContext = (): DeviceContextType => {
  const context = useContext(DeviceContext);
  if (!context) {
    throw new Error('useDeviceContext must be used within a DeviceProvider');
  }
  return context;
};