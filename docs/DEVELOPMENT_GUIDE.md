# Development Guide

## 🏗️ Project Architecture

This IoT Development Platform is built with modern web technologies optimized for ESP32 device management and IoT development.

## 🛠️ Technology Stack

### Frontend
- **React 18** - Modern React with hooks and concurrent features
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework with Gruvbox theme
- **shadcn/ui** - Modern, accessible UI components

### Key Features
- **Web Serial API** - Direct USB/Serial communication with ESP32
- **Web Bluetooth API** - BLE device connection and control
- **Monaco Editor** - VS Code-like code editing experience
- **Real-time Charts** - Live data visualization with Recharts
- **OTA Updates** - Over-the-air firmware deployment

## 🚀 Getting Started

### Prerequisites
- **Node.js 18+** - JavaScript runtime
- **npm or yarn** - Package manager
- **Modern Browser** - Chrome 89+, Edge 89+, or Firefox 90+

### Installation

1. **Clone the Repository**
   ```bash
   git clone <repository-url>
   cd iot-development-platform
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

4. **Open Browser**
   ```
   http://localhost:5173
   ```

## 📁 Project Structure

```
src/
├── components/           # React components
│   ├── ui/              # shadcn/ui base components
│   ├── code-editor/     # Code editor components
│   ├── device-control/  # Device management
│   ├── data-viz/        # Data visualization
│   └── wifi-manager/    # WiFi configuration
├── hooks/               # Custom React hooks
│   ├── ble/            # Bluetooth Low Energy hooks
│   ├── code-editor/    # Code editor functionality
│   └── useSerialPort.ts # Serial communication
├── pages/               # Main application pages
├── contexts/            # React contexts
├── utils/               # Utility functions
└── types/               # TypeScript type definitions
```

## 🔧 Key Components

### Device Connection System

#### Serial Port Communication
```typescript
// hooks/useSerialPort.ts
const {
  isConnected,
  connect,
  disconnect,
  writeData,
  readData,
  availablePorts,
  scanPorts
} = useSerialPort();
```

#### BLE Device Management
```typescript
// hooks/useBleDevice.ts
const {
  isConnected,
  connect,
  disconnect,
  writeCharacteristic,
  startNotifications,
  availableDevices,
  scanDevices
} = useBleDevice();
```

### Code Editor Integration

#### Advanced Code Compilation
```typescript
// hooks/code-editor/useCodeCompilation.ts
const {
  compileCode,
  uploadCode,
  validateSyntax,
  optimizeCode,
  estimateMemoryUsage
} = useCodeCompilation();
```

#### Smart Templates
```typescript
// components/code-editor/SmartTemplateWizard.tsx
- ESP32 basic setup templates
- Sensor integration templates
- WiFi and BLE communication templates
- OTA update templates
```

### Device Control Panel

#### Unified Control System
```typescript
// components/device-control/UnifiedControlPanel.tsx
- Real-time device monitoring
- GPIO control matrix
- Sensor data visualization
- Network topology mapping
- Device health monitoring
```

## 🎨 Theming System

### Gruvbox Color Scheme
The application uses a beautiful Gruvbox-inspired color theme:

```css
/* index.css */
.dark {
  --background: #282828;    /* gruvbox-bg0 */
  --foreground: #ebdbb2;    /* gruvbox-fg1 */
  --primary: #d65d0e;       /* gruvbox-orange */
  --accent: #98971a;        /* gruvbox-green */
}
```

### Component Styling
- Use semantic color tokens instead of direct colors
- Follow the established design system patterns
- Maintain consistent spacing and typography

## 🔌 ESP32 Integration

### Communication Protocols

#### Serial Communication
```javascript
// Baud rates: 9600, 115200, 921600
// Data format: Plain text or JSON
// Commands: Custom protocol for GPIO/sensor control
```

#### BLE Communication
```javascript
// Service UUID: Device-specific
// Characteristics: Read/Write/Notify
// Data format: Binary or string
```

#### WiFi/Network
```javascript
// HTTP REST API
// WebSocket real-time communication
// MQTT protocol support
```

### Firmware Templates

#### Basic ESP32 Template
```cpp
#include <WiFi.h>
#include <ArduinoJson.h>

void setup() {
  Serial.begin(115200);
  // Device initialization
}

void loop() {
  // Main device logic
  sendSensorData();
  handleCommands();
  delay(1000);
}
```

## 🧪 Testing

### Unit Tests
```bash
npm run test           # Run all tests
npm run test:watch     # Watch mode
npm run test:coverage  # Coverage report
```

### E2E Tests
```bash
npm run test:e2e       # Playwright tests
npm run test:accessibility  # Accessibility tests
npm run test:performance    # Performance tests
```

### Test Structure
```
tests/
├── accessibility.spec.ts  # A11y compliance
├── code-editor.spec.ts    # Editor functionality
├── device-connection.spec.ts  # Device management
├── navigation.spec.ts     # App navigation
├── performance.spec.ts    # Performance metrics
└── security.spec.ts       # Security checks
```

## 📊 Performance Optimization

### Bundle Analysis
```bash
npm run build:analyze  # Analyze bundle size
```

### Performance Tips
- Lazy load components with `React.lazy()`
- Use `useCallback` and `useMemo` for expensive operations
- Implement virtual scrolling for large data sets
- Optimize chart rendering with data sampling

## 🔒 Security Considerations

### Web APIs Security
- Web Serial API requires HTTPS in production
- Bluetooth API needs user permission
- Implement proper error handling for API calls

### Device Communication
- Validate all incoming device data
- Implement timeout mechanisms
- Use secure communication protocols when possible

## 🚀 Deployment

### Build for Production
```bash
npm run build        # Production build
npm run preview      # Preview build locally
```

### Environment Variables
```bash
# .env.local
VITE_APP_NAME="IoT Development Platform"
VITE_API_BASE_URL="https://api.example.com"
```

### Deployment Platforms
- **Vercel** - Recommended for easy deployment
- **Netlify** - Alternative static hosting
- **GitHub Pages** - Free hosting option

## 🔧 Development Workflow

### Code Style
- Use **Prettier** for formatting
- Follow **ESLint** rules
- Write meaningful commit messages
- Use TypeScript for type safety

### Git Workflow
```bash
git checkout -b feature/new-feature
# Make changes
git add .
git commit -m "feat: add new device control feature"
git push origin feature/new-feature
# Create pull request
```

### Component Development
1. Create component in appropriate directory
2. Add TypeScript interfaces
3. Implement accessibility features
4. Add unit tests
5. Update documentation

## 📖 API Documentation

### Device Communication API
```typescript
interface DeviceMessage {
  deviceId: string;
  command: string;
  data: any;
  timestamp: number;
}

interface SensorReading {
  sensorType: string;
  value: number;
  unit: string;
  timestamp: number;
}
```

### Code Editor API
```typescript
interface CompilationResult {
  success: boolean;
  errors: CompilerError[];
  warnings: CompilerWarning[];
  binarySize: number;
  memoryUsage: MemoryInfo;
}
```

## 🐛 Debugging

### Browser Developer Tools
- Use React Developer Tools extension
- Monitor Network tab for API calls
- Check Console for errors and warnings
- Use Application tab for localStorage/sessionStorage

### ESP32 Debugging
- Serial Monitor for device logs
- Logic analyzer for signal analysis
- Oscilloscope integration for waveform analysis

## 🤝 Contributing

### Development Setup
1. Fork the repository
2. Create feature branch
3. Make changes with tests
4. Ensure all tests pass
5. Submit pull request

### Code Review Guidelines
- Code follows established patterns
- Tests cover new functionality
- Documentation is updated
- Performance impact is considered
- Accessibility is maintained

## 📚 Learning Resources

### ESP32 Development
- [ESP32 Official Documentation](https://docs.espressif.com/projects/esp-idf/)
- [Arduino ESP32 Guide](https://randomnerdtutorials.com/getting-started-with-esp32/)
- [PlatformIO ESP32](https://docs.platformio.org/en/latest/platforms/espressif32.html)

### Web APIs
- [Web Serial API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Serial_API)
- [Web Bluetooth API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Bluetooth_API)
- [Chrome Extensions](https://developer.chrome.com/docs/extensions/)

Happy coding! 🎉