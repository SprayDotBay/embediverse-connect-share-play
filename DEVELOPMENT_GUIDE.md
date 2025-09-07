# ESP32 IoT Platform - Development Guide

## 📋 Table of Contents
- [Project Overview](#project-overview)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [Core Features](#core-features)
- [Development Workflow](#development-workflow)
- [API Reference](#api-reference)
- [Testing](#testing)
- [Deployment](#deployment)
- [Contributing](#contributing)

## 🚀 Project Overview

The ESP32 IoT Platform is a comprehensive web-based development environment for ESP32 microcontrollers. It provides real-time device communication, advanced GPIO control, firmware management, hardware simulation, and signal analysis tools.

### Key Features
- **Real-time Communication**: MQTT, WebSocket, and Serial connectivity
- **Advanced GPIO Control**: Interactive pin management with PWM, analog, and digital I/O
- **Hardware Simulation**: Virtual ESP32 with drag-and-drop components
- **Firmware Management**: OTA updates, version control, and custom builds
- **Signal Analysis**: Digital oscilloscope, logic analyzer, and protocol decoding
- **Code Editor**: Monaco-based editor with ESP32-specific features
- **Device Discovery**: Automatic network and BLE device detection

## 🏗️ Architecture

### Frontend Stack
- **React 18** with TypeScript for type safety
- **Vite** for fast development and building
- **Tailwind CSS** with custom design system
- **Zustand** for state management
- **React Query** for server state management
- **Monaco Editor** for code editing

### Backend Integration
- **Supabase** for database and authentication
- **Web APIs**: Serial, Bluetooth, WebSocket
- **MQTT.js** for real-time messaging
- **Socket.IO** for WebSocket communication

### Project Structure
```
src/
├── components/          # Reusable UI components
│   ├── gpio/           # GPIO control components
│   ├── hardware/       # Hardware simulation
│   ├── firmware/       # Firmware management
│   ├── analysis/       # Signal analysis tools
│   ├── realtime/       # Real-time communication
│   └── ui/             # Base UI components (shadcn/ui)
├── hooks/              # Custom React hooks
│   ├── mqtt/           # MQTT communication
│   ├── realtime/       # WebSocket & real-time
│   ├── code-editor/    # Editor functionality
│   └── optimized/      # Performance hooks
├── stores/             # Zustand stores
├── pages/              # Route components
├── utils/              # Utility functions
└── types/              # TypeScript definitions
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Modern browser with Web Serial API support

### Installation
```bash
# Clone the repository
git clone https://github.com/your-repo/esp32-iot-platform.git
cd esp32-iot-platform

# Install dependencies
npm install

# Start development server
npm run dev
```

### Environment Setup
Create a `.env.local` file:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 🔧 Core Features

### 1. Real-time Communication

#### MQTT Client
```typescript
import { useMqttClient } from '@/hooks/mqtt/useMqttClient';

const MyComponent = () => {
  const { 
    isConnected, 
    connect, 
    disconnect, 
    publish, 
    subscribe 
  } = useMqttClient();

  // Connect to MQTT broker
  const handleConnect = () => {
    connect({
      brokerUrl: 'wss://mqtt.broker.url',
      username: 'user',
      password: 'pass'
    });
  };

  // Subscribe to topics
  useEffect(() => {
    if (isConnected) {
      subscribe('esp32/+/data', (topic, message) => {
        console.log('Received:', topic, message);
      });
    }
  }, [isConnected]);

  return (
    <button onClick={handleConnect}>
      {isConnected ? 'Disconnect' : 'Connect'}
    </button>
  );
};
```

#### WebSocket Communication
```typescript
import { useAdvancedWebSocket } from '@/hooks/realtime/useAdvancedWebSocket';

const MyComponent = () => {
  const { 
    isConnected, 
    connect, 
    sendMessage, 
    subscribe 
  } = useAdvancedWebSocket();

  useEffect(() => {
    connect('ws://localhost:8080');
    
    subscribe('device-data', (data) => {
      console.log('Device data:', data);
    });
  }, []);

  return (
    <button onClick={() => sendMessage('ping', { timestamp: Date.now() })}>
      Send Ping
    </button>
  );
};
```

### 2. GPIO Control

#### Advanced GPIO Management
```typescript
import { AdvancedGpioControl } from '@/components/gpio/AdvancedGpioControl';

// Use the component in your page
<AdvancedGpioControl />
```

#### Custom GPIO Hook
```typescript
import { useGpioPins } from '@/hooks/useGpioPins';

const MyComponent = () => {
  const { 
    pins, 
    updatePinValue, 
    configurePins, 
    processSerialData 
  } = useGpioPins();

  // Configure GPIO pin
  const setupLED = () => {
    configurePins([{
      pin: 16,
      name: 'Status LED',
      type: 'output',
      value: false
    }]);
  };

  // Toggle LED
  const toggleLED = () => {
    const ledPin = pins.find(p => p.pin === 16);
    updatePinValue(16, !ledPin?.value);
  };

  return (
    <button onClick={toggleLED}>Toggle LED</button>
  );
};
```

### 3. Hardware Simulation

#### Interactive Simulator
```typescript
import { InteractiveHardwareSimulator } from '@/components/hardware/InteractiveHardwareSimulator';

// Use the full hardware simulator
<InteractiveHardwareSimulator />
```

### 4. Firmware Management

#### Advanced Firmware Manager
```typescript
import { AdvancedFirmwareManager } from '@/components/firmware/AdvancedFirmwareManager';

// Complete firmware management interface
<AdvancedFirmwareManager />
```

### 5. Signal Analysis

#### Signal Analysis Tools
```typescript
import { SignalAnalysisTools } from '@/components/analysis/SignalAnalysisTools';

// Full signal analysis suite
<SignalAnalysisTools />
```

## 🔄 Development Workflow

### 1. Component Development
- Use TypeScript for all components
- Follow the existing component structure
- Implement responsive design with Tailwind CSS
- Add proper accessibility attributes

### 2. State Management
- Use Zustand for global state
- Keep component state local when possible
- Use React Query for server state

### 3. Styling Guidelines
- Use semantic design tokens from `index.css`
- Avoid hardcoded colors/values
- Use HSL color format consistently
- Follow the design system patterns

### 4. Performance Optimization
- Use React.memo for expensive components
- Implement virtual scrolling for large lists
- Lazy load heavy components
- Use Web Workers for intensive computations

## 📚 API Reference

### Hooks

#### useMqttClient
```typescript
interface MqttClientHook {
  isConnected: boolean;
  isConnecting: boolean;
  connect: (config: MqttConfig) => Promise<void>;
  disconnect: () => void;
  publish: (topic: string, message: any) => void;
  subscribe: (topic: string, callback: MessageCallback) => void;
  unsubscribe: (topic: string) => void;
}
```

#### useAdvancedWebSocket
```typescript
interface AdvancedWebSocketHook {
  isConnected: boolean;
  connect: (url: string) => void;
  disconnect: () => void;
  sendMessage: (type: string, data: any) => void;
  subscribe: (type: string, callback: MessageCallback) => void;
  unsubscribe: (type: string) => void;
}
```

#### useGpioPins
```typescript
interface GpioPinsHook {
  pins: GpioPin[];
  updatePinValue: (pin: number, value: boolean) => void;
  configurePins: (config: Partial<GpioPin>[]) => void;
  processSerialData: (data: string) => void;
}
```

### Components

#### AdvancedGpioControl
Props: None (self-contained)
Features:
- Pin configuration and control
- PWM signal generation
- Analog input monitoring
- Preset management
- Real-time waveform display

#### InteractiveHardwareSimulator
Props: None (self-contained)
Features:
- Visual ESP32 pinout
- Drag-and-drop components
- Real-time simulation
- Circuit validation

#### AdvancedFirmwareManager
Props: None (self-contained)
Features:
- OTA firmware updates
- Version management
- Custom firmware builds
- Batch operations

## 🧪 Testing

### Running Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Test Structure
```
tests/
├── accessibility.spec.ts    # Accessibility tests
├── code-editor.spec.ts     # Code editor functionality
├── device-connection.spec.ts # Device communication
├── navigation.spec.ts      # Navigation and routing
├── performance.spec.ts     # Performance benchmarks
├── security.spec.ts        # Security tests
└── wifi-manager.spec.ts    # WiFi management
```

### Writing Tests
```typescript
import { test, expect } from '@playwright/test';

test('GPIO control functionality', async ({ page }) => {
  await page.goto('/');
  
  // Test GPIO pin toggle
  await page.click('[data-testid="gpio-pin-16"]');
  await expect(page.locator('[data-testid="pin-status-16"]'))
    .toHaveText('HIGH');
});
```

## 🚀 Deployment

### Production Build
```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

### Environment Variables
```env
# Production
VITE_SUPABASE_URL=your_production_supabase_url
VITE_SUPABASE_ANON_KEY=your_production_supabase_key
VITE_APP_ENV=production
```

### Docker Deployment
```bash
# Build Docker image
docker build -t esp32-iot-platform .

# Run container
docker run -p 3000:3000 esp32-iot-platform
```

### Self-Hosting with Podman
See [PODMAN_SELF_HOSTING.md](./PODMAN_SELF_HOSTING.md) for detailed instructions.

## 🤝 Contributing

### Development Guidelines
1. Follow TypeScript best practices
2. Use semantic commit messages
3. Add tests for new features
4. Update documentation
5. Follow the existing code style

### Commit Message Format
```
type(scope): description

feat(gpio): add PWM signal generation
fix(mqtt): resolve connection timeout issue
docs(api): update hook documentation
```

### Pull Request Process
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Update documentation
6. Submit pull request

## 📖 Additional Resources

- [ESP32 Setup Guide](./ESP32_SETUP_GUIDE.md)
- [Self-Hosting Guide](./SELF_HOSTING.md)
- [Testing Guide](./testing-guide.md)
- [Troubleshooting](./TROUBLESHOOTING.md)

## 📞 Support

- GitHub Issues: [Report bugs and request features](https://github.com/your-repo/issues)
- Discussions: [Community discussions](https://github.com/your-repo/discussions)
- Documentation: [Full documentation](https://docs.your-domain.com)

---

Made with ❤️ for the ESP32 community