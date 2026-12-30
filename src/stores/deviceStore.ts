import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

export interface DeviceInfo {
  id: string;
  name: string;
  type: 'serial' | 'ble' | 'network';
  status: 'connected' | 'disconnected' | 'connecting' | 'error';
  lastSeen: Date;
  data: Record<string, unknown>;
  ipAddress?: string;
  batteryLevel?: number;
  firmwareVersion?: string;
  mac?: string;
  port?: string;
}

export interface DeviceConnection {
  isConnected: boolean;
  isConnecting: boolean;
  device: DeviceInfo | null;
  error: string | null;
}

export interface DeviceState {
  // Devices
  devices: DeviceInfo[];
  activeDeviceId: string | null;
  
  // Connections
  serialConnection: DeviceConnection;
  bleConnection: DeviceConnection;
  networkConnection: DeviceConnection;
  
  // Actions
  addDevice: (device: DeviceInfo) => void;
  removeDevice: (deviceId: string) => void;
  updateDevice: (deviceId: string, updates: Partial<DeviceInfo>) => void;
  setActiveDevice: (deviceId: string | null) => void;
  updateConnection: (type: 'serial' | 'ble' | 'network', connection: Partial<DeviceConnection>) => void;
  clearConnections: () => void;
}

const initialConnection: DeviceConnection = {
  isConnected: false,
  isConnecting: false,
  device: null,
  error: null,
};

export const useDeviceStore = create<DeviceState>()(
  devtools(
    (set, get) => ({
      // Initial state
      devices: [],
      activeDeviceId: null,
      serialConnection: { ...initialConnection },
      bleConnection: { ...initialConnection },
      networkConnection: { ...initialConnection },

      // Actions
      addDevice: (device) =>
        set(
          (state) => ({
            devices: [...state.devices.filter(d => d.id !== device.id), device],
          }),
          false,
          'addDevice'
        ),

      removeDevice: (deviceId) =>
        set(
          (state) => ({
            devices: state.devices.filter(d => d.id !== deviceId),
            activeDeviceId: state.activeDeviceId === deviceId ? null : state.activeDeviceId,
          }),
          false,
          'removeDevice'
        ),

      updateDevice: (deviceId, updates) =>
        set(
          (state) => ({
            devices: state.devices.map(d =>
              d.id === deviceId ? { ...d, ...updates, lastSeen: new Date() } : d
            ),
          }),
          false,
          'updateDevice'
        ),

      setActiveDevice: (deviceId) =>
        set({ activeDeviceId: deviceId }, false, 'setActiveDevice'),

      updateConnection: (type, connectionUpdates) =>
        set(
          (state) => {
            const connectionKey = `${type}Connection` as keyof Pick<DeviceState, 'serialConnection' | 'bleConnection' | 'networkConnection'>;
            return {
              ...state,
              [connectionKey]: { 
                ...state[connectionKey], 
                ...connectionUpdates 
              },
            };
          },
          false,
          `updateConnection_${type}`
        ),

      clearConnections: () =>
        set(
          {
            serialConnection: { ...initialConnection },
            bleConnection: { ...initialConnection },
            networkConnection: { ...initialConnection },
          },
          false,
          'clearConnections'
        ),
    }),
    { name: 'DeviceStore' }
  )
);