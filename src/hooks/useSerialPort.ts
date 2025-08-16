import { useState, useEffect, useCallback } from 'react';

interface SerialOptions {
  baudRate?: number;
  dataBits?: number;
  stopBits?: number;
  parity?: 'none' | 'even' | 'odd';
  bufferSize?: number;
  flowControl?: 'none' | 'hardware';
}

interface SerialPortInfo {
  path: string;
  manufacturer?: string;
  productId?: string;
  vendorId?: string;
}

export const useSerialPort = () => {
  const [port, setPort] = useState<SerialPort | null>(null);
  const [reader, setReader] = useState<ReadableStreamDefaultReader | null>(null);
  const [writer, setWriter] = useState<WritableStreamDefaultWriter | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [availablePorts, setAvailablePorts] = useState<SerialPortInfo[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [baudRate, setBaudRate] = useState(115200);
  const [connectionAttempts, setConnectionAttempts] = useState(0);
  const [lastError, setLastError] = useState<string | null>(null);
  
  // Check if Web Serial API is supported and allowed
  const isSupported = typeof navigator !== 'undefined' && 'serial' in navigator;
  const isInSandbox = window.location.hostname.includes('lovable.app') || 
                     window.location.hostname.includes('localhost') ||
                     window.location.hostname.includes('preview');
  
  // Enhanced port scanning with better error handling for sandboxed environments
  const scanPorts = useCallback(async () => {
    if (!isSupported) {
      setLastError("Web Serial API is not supported in this browser. Please use Chrome, Edge, or Opera.");
      return false;
    }
    
    if (isInSandbox) {
      setLastError("Serial port access is restricted in sandbox environments. Please deploy this app or run it locally to connect to ESP32 devices.");
      
      // Provide mock data for development purposes
      const mockPorts: SerialPortInfo[] = [
        {
          path: 'COM3 (Mock)',
          manufacturer: 'Silicon Labs (ESP32 Compatible)',
          productId: '0xea60',
          vendorId: '0x10c4'
        },
        {
          path: '/dev/ttyUSB0 (Mock)',
          manufacturer: 'Espressif Systems (ESP32)',
          productId: '0x0001',
          vendorId: '0x303a'
        }
      ];
      
      setAvailablePorts(mockPorts);
      return true;
    }
    
    try {
      setIsScanning(true);
      setLastError(null);
      
      const knownESP32Vendors = [
        { id: '0x10c4', name: 'Silicon Labs' },
        { id: '0x1a86', name: 'QinHeng Electronics' },
        { id: '0x303a', name: 'Espressif' }
      ];
      
      const ports = await navigator.serial.getPorts();
      
      const portInfos: SerialPortInfo[] = await Promise.all(
        ports.map(async (p) => {
          const info = p.getInfo();
          let manufacturer = 'Unknown';
          
          if (info.usbVendorId) {
            const vendorHex = '0x' + info.usbVendorId.toString(16);
            const knownVendor = knownESP32Vendors.find(v => v.id === vendorHex);
            if (knownVendor) {
              manufacturer = `${knownVendor.name} (Likely ESP32)`;
            }
          }
          
          return {
            path: `Port ${ports.indexOf(p) + 1}`,
            manufacturer: manufacturer,
            productId: info.usbProductId ? '0x' + info.usbProductId.toString(16) : undefined,
            vendorId: info.usbVendorId ? '0x' + info.usbVendorId.toString(16) : undefined,
          };
        })
      );
      
      setAvailablePorts(portInfos);
      return true;
    } catch (error) {
      console.error('Failed to scan serial ports:', error);
      
      if (error instanceof Error && error.name === 'SecurityError') {
        setLastError("Serial port access is restricted. Please ensure you're running this app in a compatible environment with proper permissions.");
      } else {
        setLastError(`Failed to scan ports: ${error instanceof Error ? error.message : String(error)}`);
      }
      return false;
    } finally {
      setIsScanning(false);
    }
  }, [isSupported, isInSandbox]);
  
  // Enhanced connection with sandbox detection
  const connect = useCallback(async (options: SerialOptions = {}): Promise<boolean> => {
    if (!isSupported) {
      setLastError("Web Serial API is not supported in this browser. Please use Chrome, Edge, or Opera.");
      return false;
    }
    
    if (isInSandbox) {
      setLastError("Cannot connect to real devices in sandbox environment. Deploy this app or run locally to connect to your ESP32.");
      return false;
    }
    
    try {
      setConnectionAttempts(prev => prev + 1);
      setLastError(null);
      
      const selectedPort = await navigator.serial.requestPort({
        filters: [
          { usbVendorId: 0x10C4 },
          { usbVendorId: 0x1A86 },
          { usbVendorId: 0x303A }
        ]
      });
      
      if (selectedPort.readable || selectedPort.writable) {
        await selectedPort.close();
      }
      
      await selectedPort.open({
        baudRate: options.baudRate || baudRate,
        dataBits: options.dataBits || 8,
        stopBits: options.stopBits || 1,
        parity: options.parity || 'none',
        bufferSize: options.bufferSize || 255,
        flowControl: options.flowControl || 'none',
      });
      
      setPort(selectedPort);
      
      const portReader = selectedPort.readable?.getReader();
      const portWriter = selectedPort.writable?.getWriter();
      
      if (portReader && portWriter) {
        setReader(portReader);
        setWriter(portWriter);
        setIsConnected(true);
        setLastError(null);
        return true;
      } else {
        throw new Error('Failed to get reader or writer for the serial port');
      }
    } catch (error) {
      console.error('Serial connection error:', error);
      setLastError(`Connection error: ${error instanceof Error ? error.message : String(error)}`);
      setIsConnected(false);
      return false;
    }
  }, [baudRate, isSupported, isInSandbox]);
  
  // Robust disconnect function
  const disconnect = useCallback(async (): Promise<boolean> => {
    try {
      if (reader) {
        reader.releaseLock();
        setReader(null);
      }
      
      if (writer) {
        writer.releaseLock();
        setWriter(null);
      }
      
      if (port) {
        await port.close();
        setPort(null);
      }
      
      setIsConnected(false);
      return true;
    } catch (error) {
      console.error('Serial disconnection error:', error);
      setLastError(`Disconnection error: ${error instanceof Error ? error.message : String(error)}`);
      return false;
    }
  }, [port, reader, writer]);
  
  // Enhanced read with error handling and reconnection
  const readData = useCallback(async (): Promise<string | null> => {
    if (!reader || !isConnected) return null;
    
    try {
      const { value, done } = await reader.read();
      
      if (done) {
        setIsConnected(false);
        return null;
      }
      
      const decoder = new TextDecoder();
      return decoder.decode(value);
    } catch (error) {
      console.error('Serial read error:', error);
      setLastError(`Read error: ${error instanceof Error ? error.message : String(error)}`);
      
      if (port && isConnected) {
        try {
          await disconnect();
        } catch (cleanupError) {
          console.error('Error during cleanup after read failure:', cleanupError);
        }
      }
      
      return null;
    }
  }, [reader, isConnected, port, disconnect]);
  
  // Enhanced write with error handling and chunking for large data
  const writeData = useCallback(async (data: string): Promise<boolean> => {
    if (!writer || !isConnected) return false;
    
    try {
      const encoder = new TextEncoder();
      const normalizedData = data.endsWith('\r\n') ? data : data + '\r\n';
      const encoded = encoder.encode(normalizedData);
      
      const CHUNK_SIZE = 512;
      if (encoded.length > CHUNK_SIZE) {
        for (let i = 0; i < encoded.length; i += CHUNK_SIZE) {
          const chunk = encoded.slice(i, i + CHUNK_SIZE);
          await writer.write(chunk);
          await new Promise(resolve => setTimeout(resolve, 5));
        }
      } else {
        await writer.write(encoded);
      }
      
      return true;
    } catch (error) {
      console.error('Serial write error:', error);
      setLastError(`Write error: ${error instanceof Error ? error.message : String(error)}`);
      
      if (error instanceof Error && error.message.includes('disconnected') && isConnected) {
        try {
          await disconnect();
        } catch (cleanupError) {
          console.error('Error during cleanup after write failure:', cleanupError);
        }
      }
      
      return false;
    }
  }, [writer, isConnected, disconnect]);
  
  // Change baud rate with better error handling
  const changeBaudRate = useCallback(async (newBaudRate: number): Promise<boolean> => {
    setBaudRate(newBaudRate);
    
    if (isConnected) {
      try {
        await disconnect();
        return await connect({ baudRate: newBaudRate });
      } catch (error) {
        console.error('Error changing baud rate:', error);
        setLastError(`Baud rate change error: ${error instanceof Error ? error.message : String(error)}`);
        return false;
      }
    }
    
    return true;
  }, [connect, disconnect, isConnected]);
  
  // Auto-discovery with sandbox detection
  useEffect(() => {
    if (isSupported && !isInSandbox) {
      scanPorts().catch(console.error);
      
      const checkForDeviceChanges = setInterval(() => {
        scanPorts().catch(console.error);
      }, 5000);
      
      return () => {
        clearInterval(checkForDeviceChanges);
      };
    } else if (isInSandbox) {
      // Show mock data immediately in sandbox - but don't repeatedly scan
      scanPorts();
    }
  }, [isSupported, isInSandbox]);
  
  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (reader) {
        reader.releaseLock();
      }
      if (writer) {
        writer.releaseLock();
      }
      if (port && port.readable && port.writable) {
        port.close().catch(console.error);
      }
    };
  }, [port, reader, writer]);
  
  return {
    isSupported,
    isConnected,
    connect,
    disconnect,
    readData,
    writeData,
    scanPorts,
    availablePorts,
    isScanning,
    baudRate,
    changeBaudRate,
    connectionAttempts,
    lastError,
    isInSandbox
  };
};
