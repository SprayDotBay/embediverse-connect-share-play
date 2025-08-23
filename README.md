# 🚀 ESP32 IoT Development Platform

A comprehensive, professional-grade IoT development environment for ESP32 microcontrollers with real-time device management, advanced code editing, and powerful data visualization capabilities.

![ESP32 IoT Platform](https://img.shields.io/badge/ESP32-IoT%20Platform-orange?style=for-the-badge&logo=espressif)
![React](https://img.shields.io/badge/React-18+-blue?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5+-blue?style=for-the-badge&logo=typescript)
![Web APIs](https://img.shields.io/badge/Web%20APIs-Serial%20%2B%20Bluetooth-green?style=for-the-badge)

## ✨ Key Features

### 🔌 Universal Device Connectivity
- **Serial/USB Connection** - Direct communication with ESP32 via Web Serial API
- **Bluetooth Low Energy** - Wireless device management and control
- **WiFi/Network Integration** - HTTP, WebSocket, and MQTT protocols
- **Multi-Device Support** - Manage multiple ESP32 devices simultaneously

### 💻 Professional Code Editor
- **Monaco Editor Integration** - VS Code-like editing experience
- **Real-time Compilation** - Instant syntax validation and error checking
- **OTA Updates** - Over-the-air firmware deployment
- **Smart Templates** - Pre-built ESP32 project templates
- **Memory Analysis** - Code size optimization and usage estimation

### 🎛️ Comprehensive Control Center
- **Unified Device Dashboard** - Real-time monitoring of all connected devices
- **GPIO Control Matrix** - Interactive pin configuration and control
- **Sensor Data Visualization** - Live charts, gauges, and metrics
- **Device Health Monitor** - Temperature, power, and performance tracking
- **Network Topology** - Visual representation of device connections

### 📊 Advanced Data Analytics
- **Real-time Charts** - Interactive data visualization with Recharts
- **Historical Analysis** - Time-series data analysis and trends
- **Data Export** - CSV, JSON, and database integration
- **Custom Dashboards** - Configurable monitoring interfaces
- **Predictive Analytics** - AI-powered insights and alerts

### 🛠️ Professional Development Tools
- **Logic Analyzer** - Real-time pin state monitoring
- **Memory Profiler** - Heap usage and leak detection
- **Performance Analyzer** - CPU timing and optimization
- **Security Scanner** - Code vulnerability analysis
- **Hardware Simulator** - Test without physical devices

## 🚀 Quick Start

### Prerequisites
- **Node.js 18+** and npm
- **Modern Browser** (Chrome 89+, Edge 89+, Firefox 90+)
- **ESP32 Development Board** with USB cable

### Installation

1. **Clone and Setup**
   ```bash
   git clone <repository-url>
   cd esp32-iot-platform
   npm install
   npm run dev
   ```

2. **Open Platform**
   ```
   http://localhost:5173
   ```

3. **Connect Your ESP32**
   - Upload test firmware to your ESP32
   - Navigate to **Devices → Device Connection**
   - Click **"Scan Ports"** and select your ESP32
   - Start monitoring and controlling your device!

## 📖 Documentation

### 📚 Complete Guides
- **[ESP32 Setup Guide](docs/ESP32_SETUP_GUIDE.md)** - Hardware setup and connection methods
- **[Development Guide](docs/DEVELOPMENT_GUIDE.md)** - Architecture and development workflow
- **[API Documentation](docs/API_DOCUMENTATION.md)** - Complete API reference
- **[Troubleshooting](docs/TROUBLESHOOTING.md)** - Common issues and solutions

### 🎯 Quick Links
- **[Firmware Templates](src/utils/)** - Ready-to-use ESP32 code templates
- **[Component Library](src/components/)** - Reusable UI components
- **[Custom Hooks](src/hooks/)** - React hooks for device management
- **[Testing Suite](tests/)** - Comprehensive test coverage

## 💡 Usage Examples

### Basic ESP32 Connection
```typescript
import { useSerialPort } from '@/hooks/useSerialPort';

const MyComponent = () => {
  const { connect, writeData, isConnected } = useSerialPort();
  
  const handleConnect = async () => {
    await connect('/dev/ttyUSB0');
    await writeData('LED:ON');
  };
};
```

### BLE Device Control
```typescript
import { useBleDevice } from '@/hooks/useBleDevice';

const BleController = () => {
  const { connect, writeCharacteristic } = useBleDevice();
  
  const controlDevice = async () => {
    await connect('ESP32-Device');
    await writeCharacteristic('gpio-control', 'PIN2:HIGH');
  };
};
```

### Real-time Data Visualization
```tsx
import { RealTimeChart } from '@/components/data-viz/RealTimeChart';

<RealTimeChart
  data={sensorData}
  metrics={['temperature', 'humidity', 'pressure']}
  updateInterval={1000}
/>
```

## 🏗️ Project Structure

```
src/
├── components/           # React components
│   ├── code-editor/     # Monaco editor integration
│   ├── device-control/  # Device management UI
│   ├── data-viz/        # Data visualization components
│   └── ui/              # shadcn/ui base components
├── hooks/               # Custom React hooks
│   ├── ble/            # Bluetooth Low Energy
│   ├── code-editor/    # Editor functionality
│   └── useSerialPort.ts # Serial communication
├── pages/               # Main application pages
├── utils/               # Firmware templates & utilities
└── types/               # TypeScript definitions
```

## 🧪 Testing & Quality

### Comprehensive Test Suite
```bash
npm run test              # Unit tests
npm run test:e2e          # End-to-end tests
npm run test:accessibility # A11y compliance
npm run test:performance  # Performance benchmarks
npm run test:security     # Security analysis
```

### Code Quality
- **TypeScript** - Full type safety
- **ESLint + Prettier** - Code formatting and linting
- **Playwright** - E2E testing framework
- **Lighthouse CI** - Performance monitoring

## 🎨 Design System

Beautiful **Gruvbox-inspired** theme with:
- **Dark/Light Mode** - Automatic theme switching
- **Semantic Colors** - Consistent design tokens
- **Responsive Design** - Mobile-first approach
- **Accessibility** - WCAG 2.1 AA compliance
- **Modern UI** - shadcn/ui component library

## 📊 Performance

- **⚡ Fast Builds** - Vite-powered development
- **🔄 Real-time Updates** - WebSocket and Serial API
- **📱 Mobile Optimized** - Responsive across all devices
- **🚀 Production Ready** - Optimized builds and lazy loading

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Workflow
1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support & Community

- **🐛 Issues** - [GitHub Issues](https://github.com/your-repo/issues)
- **💬 Discussions** - [GitHub Discussions](https://github.com/your-repo/discussions)
- **📧 Email** - support@your-platform.com
- **🔗 Discord** - [Join our community](https://discord.gg/your-server)

## 🚀 Deployment

### Quick Deploy
```bash
npm run build     # Production build
npm run preview   # Preview build locally
```

### Deployment Platforms
- **Vercel** - Recommended (zero-config deployment)
- **Netlify** - Alternative static hosting
- **GitHub Pages** - Free hosting option

---

## 🏆 Why Choose This Platform?

### ✅ **Professional Grade**
Unlike basic IoT tools, this platform offers enterprise-level features with real-time compilation, advanced debugging, and comprehensive device management.

### ✅ **Modern Technology Stack**
Built with cutting-edge web technologies including React 18, TypeScript, and modern Web APIs for the best developer experience.

### ✅ **Comprehensive Solution**
Everything you need in one place - code editing, device management, data visualization, and debugging tools.

### ✅ **Extensible Architecture**
Clean, modular codebase that's easy to extend and customize for your specific needs.

### ✅ **Active Development**
Continuously updated with new features, bug fixes, and ESP32 compatibility improvements.

---

**Ready to build amazing IoT projects with ESP32?** 🚀

[Get Started Now](docs/ESP32_SETUP_GUIDE.md) | [View Documentation](docs/) | [Join Community](https://discord.gg/your-server)

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/ed843c56-3e33-4c75-9ac1-19faaba2c4cd) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)
