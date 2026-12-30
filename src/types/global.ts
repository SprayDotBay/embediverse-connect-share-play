// Global type definitions for the ESP32 IoT Platform

export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

// Device related types
export type DeviceStatus = 'connected' | 'disconnected' | 'connecting' | 'error';
export type DeviceType = 'serial' | 'ble' | 'network';
export type ConnectionType = 'usb' | 'wifi' | 'bluetooth';

export interface GPIOPin {
  number: number;
  mode: 'input' | 'output' | 'analog' | 'pwm';
  value: number | boolean;
  label?: string;
}

export interface SensorReading {
  timestamp: Date;
  sensorId: string;
  type: 'temperature' | 'humidity' | 'pressure' | 'light' | 'motion';
  value: number;
  unit: string;
}

// Project and file types
export interface ProjectMetadata {
  name: string;
  description: string;
  author: string;
  version: string;
  target: 'esp32' | 'arduino' | 'generic';
  dependencies: string[];
  tags: string[];
}

export interface FileSystemItem {
  path: string;
  name: string;
  type: 'file' | 'directory';
  size?: number;
  children?: FileSystemItem[];
}

// Code editor types
export type EditorLanguage = 'cpp' | 'c' | 'javascript' | 'typescript' | 'python' | 'json' | 'plaintext';
export type EditorTheme = 'vs-dark' | 'vs-light' | 'hc-black';

// Communication protocols
export interface SerialConfig {
  baudRate: number;
  dataBits: 7 | 8;
  stopBits: 1 | 2;
  parity: 'none' | 'even' | 'odd';
  flowControl: 'none' | 'hardware';
}

export interface NetworkConfig {
  ssid: string;
  password: string;
  security: 'open' | 'wep' | 'wpa' | 'wpa2';
  ip?: string;
  gateway?: string;
  subnet?: string;
  dns?: string;
}

// API response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}

export interface PaginatedResponse<T = unknown> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Event system types
export type EventType = 
  | 'device:connected'
  | 'device:disconnected' 
  | 'device:error'
  | 'data:received'
  | 'file:saved'
  | 'project:loaded'
  | 'compilation:started'
  | 'compilation:completed'
  | 'upload:started'
  | 'upload:completed';

export interface AppEvent<T = unknown> {
  type: EventType;
  timestamp: Date;
  payload: T;
}

// Theme and UI types
export type ThemeMode = 'light' | 'dark' | 'system';
export type FontSize = 'sm' | 'md' | 'lg' | 'xl';

// Utility types
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
export type RequiredBy<T, K extends keyof T> = T & Required<Pick<T, K>>;
export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};