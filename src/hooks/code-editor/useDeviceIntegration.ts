import { useState, useCallback, useEffect } from 'react';
import { useSerialPort } from "@/hooks/useSerialPort";
import { useBleDevice } from "@/hooks/useBleDevice";
import { toast } from "@/hooks/use-toast";

export interface DeviceConnection {
  type: 'serial' | 'ble' | 'wifi' | 'none';
  status: 'connected' | 'connecting' | 'disconnected' | 'error';
  deviceName?: string;
  lastError?: string;
}

export const useDeviceIntegration = () => {
  const serialHooks = useSerialPort();
  const bleHooks = useBleDevice();
  
  const [activeConnection, setActiveConnection] = useState<DeviceConnection>({
    type: 'none',
    status: 'disconnected'
  });

  // Monitor serial connection status
  useEffect(() => {
    if (serialHooks.isConnected) {
      setActiveConnection({
        type: 'serial',
        status: 'connected',
        deviceName: 'Serial Device'
      });
    } else if (serialHooks.lastError) {
      setActiveConnection({
        type: 'serial',
        status: 'error',
        lastError: serialHooks.lastError
      });
    }
  }, [serialHooks.isConnected, serialHooks.lastError]);

  // Monitor BLE connection status
  useEffect(() => {
    if (bleHooks.isConnected && bleHooks.device) {
      setActiveConnection({
        type: 'ble',
        status: 'connected',
        deviceName: bleHooks.device.name || 'BLE Device'
      });
    } else if (bleHooks.connecting) {
      setActiveConnection({
        type: 'ble',
        status: 'connecting'
      });
    } else if (bleHooks.error) {
      setActiveConnection({
        type: 'ble',
        status: 'error',
        lastError: bleHooks.error
      });
    }
  }, [bleHooks.isConnected, bleHooks.connecting, bleHooks.error, bleHooks.device]);

  // Upload code to device
  const uploadCode = useCallback(async (code: string, fileName: string) => {
    if (activeConnection.status !== 'connected') {
      toast({
        title: "Upload Failed",
        description: "No device connected. Please connect a device first.",
        variant: "destructive"
      });
      return false;
    }

    try {
      toast({
        title: "Upload Started",
        description: `Uploading ${fileName} to ${activeConnection.deviceName}...`
      });

      // Simulate upload process
      await new Promise(resolve => setTimeout(resolve, 2000));

      if (activeConnection.type === 'serial') {
        // For serial devices, we could potentially send compile commands
        if (serialHooks.writeData) {
          serialHooks.writeData(`// Uploading: ${fileName}\n`);
        }
      } else if (activeConnection.type === 'ble') {
        // For BLE devices, we could send code via characteristics
        if (bleHooks.writeData) {
          await bleHooks.writeData(code);
        }
      }

      toast({
        title: "Upload Complete",
        description: `${fileName} uploaded successfully to ${activeConnection.deviceName}`,
      });

      return true;
    } catch (error) {
      toast({
        title: "Upload Failed",
        description: `Failed to upload ${fileName}: ${error instanceof Error ? error.message : 'Unknown error'}`,
        variant: "destructive"
      });
      return false;
    }
  }, [activeConnection, serialHooks, bleHooks]);

  // Get device information
  const getDeviceInfo = useCallback(async () => {
    if (activeConnection.status !== 'connected') {
      return null;
    }

    try {
      if (activeConnection.type === 'serial') {
        // Request device info via serial
        if (serialHooks.writeData) {
          serialHooks.writeData('INFO\n');
          // In a real implementation, you'd wait for and parse the response
          return {
            type: 'serial',
            name: activeConnection.deviceName,
            status: 'connected'
          };
        }
      } else if (activeConnection.type === 'ble') {
        // Get BLE device info
        return {
          type: 'ble',
          name: bleHooks.device?.name || 'Unknown BLE Device',
          id: bleHooks.device?.id,
          status: 'connected'
        };
      }
    } catch (error) {
      console.error('Error getting device info:', error);
    }

    return null;
  }, [activeConnection, serialHooks, bleHooks]);

  // Disconnect current device
  const disconnectDevice = useCallback(async () => {
    try {
      if (activeConnection.type === 'serial' && serialHooks.disconnect) {
        await serialHooks.disconnect();
      } else if (activeConnection.type === 'ble' && bleHooks.disconnect) {
        await bleHooks.disconnect();
      }

      setActiveConnection({
        type: 'none',
        status: 'disconnected'
      });

      toast({
        title: "Device Disconnected",
        description: "Device has been disconnected successfully."
      });
    } catch (error) {
      toast({
        title: "Disconnect Failed",
        description: `Failed to disconnect device: ${error instanceof Error ? error.message : 'Unknown error'}`,
        variant: "destructive"
      });
    }
  }, [activeConnection, serialHooks, bleHooks]);

  // Send command to device
  const sendCommand = useCallback(async (command: string) => {
    if (activeConnection.status !== 'connected') {
      toast({
        title: "Command Failed",
        description: "No device connected",
        variant: "destructive"
      });
      return false;
    }

    try {
      if (activeConnection.type === 'serial' && serialHooks.writeData) {
        serialHooks.writeData(command);
        return true;
      } else if (activeConnection.type === 'ble' && bleHooks.writeData) {
        await bleHooks.writeData(command);
        return true;
      }
    } catch (error) {
      toast({
        title: "Command Failed",
        description: `Failed to send command: ${error instanceof Error ? error.message : 'Unknown error'}`,
        variant: "destructive"
      });
    }

    return false;
  }, [activeConnection, serialHooks, bleHooks]);

  return {
    activeConnection,
    serialHooks,
    bleHooks,
    uploadCode,
    getDeviceInfo,
    disconnectDevice,
    sendCommand
  };
};