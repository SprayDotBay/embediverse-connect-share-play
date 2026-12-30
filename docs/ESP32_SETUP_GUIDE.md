# ESP32 Setup and Connection Guide

## 🚀 Quick Start

This comprehensive guide will help you set up your ESP32 devices and connect them to the IoT Development Platform.

## 📋 Prerequisites

### Hardware Requirements
- **ESP32 Development Board** (ESP32-WROOM-32, ESP32-S3, ESP32-C3, etc.)
- **USB Cable** (USB-A to Micro-USB or USB-C depending on your board)
- **Computer** with Chrome/Edge browser (Web Serial API support required)

### Software Requirements
- **Modern Web Browser** (Chrome 89+, Edge 89+, Opera 75+)
- **Arduino IDE** or **PlatformIO** (for firmware development)
- **ESP32 Board Package** installed

## 🔧 ESP32 Board Setup

### 1. Install ESP32 Board Package

#### Using Arduino IDE:
1. Open Arduino IDE
2. Go to **File → Preferences**
3. Add this URL to "Additional Board Manager URLs":
   ```
   https://dl.espressif.com/dl/package_esp32_index.json
   ```
4. Go to **Tools → Board → Boards Manager**
5. Search for "ESP32" and install "ESP32 by Espressif Systems"

#### Using PlatformIO:
1. Install PlatformIO extension in VS Code
2. Create new project with ESP32 board
3. PlatformIO will automatically handle the toolchain

### 2. Basic ESP32 Test Code

Upload this test code to verify your ESP32 is working:

```cpp
#include <WiFi.h>

void setup() {
  Serial.begin(115200);
  Serial.println("ESP32 IoT Platform Test");
  Serial.println("Device ID: " + WiFi.macAddress());
  
  // Initialize built-in LED
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  // Blink LED and send sensor data
  digitalWrite(LED_BUILTIN, HIGH);
  Serial.println("STATUS:ONLINE");
  Serial.println("TEMP:" + String(random(20, 30)));
  Serial.println("HUMIDITY:" + String(random(40, 80)));
  delay(1000);
  
  digitalWrite(LED_BUILTIN, LOW);
  delay(1000);
}
```

## 🌐 Platform Connection Methods

### Method 1: Serial/USB Connection (Recommended for Development)

1. **Connect ESP32 to Computer**
   - Use USB cable to connect ESP32 to your computer
   - Ensure proper drivers are installed (usually automatic)

2. **Open IoT Platform**
   - Navigate to the **Devices** page
   - Click **Device Connection** tab
   - Select **Serial** connection type

3. **Scan and Connect**
   - Click **"Scan Ports"** button
   - Select your ESP32 port (usually COM3, COM4 on Windows or /dev/ttyUSB0 on Linux)
   - Set baud rate to **115200** (or match your ESP32 code)
   - Click **"Connect"**

4. **Verify Connection**
   - Check the **Serial Monitor** for data
   - Green status indicator shows successful connection
   - Real-time data should appear in the **Control Center**

### Method 2: Bluetooth Low Energy (BLE)

1. **ESP32 BLE Setup Code**:
```cpp
#include "BLEDevice.h"
#include "BLEServer.h"
#include "BLEUtils.h"
#include "BLE2902.h"

BLEServer* pServer = NULL;
BLECharacteristic* pCharacteristic = NULL;

#define SERVICE_UUID        "12345678-1234-1234-1234-123456789abc"
#define CHARACTERISTIC_UUID "87654321-4321-4321-4321-cba987654321"

void setup() {
  Serial.begin(115200);
  BLEDevice::init("ESP32-IoT-Device");
  
  pServer = BLEDevice::createServer();
  BLEService *pService = pServer->createService(SERVICE_UUID);
  
  pCharacteristic = pService->createCharacteristic(
                      CHARACTERISTIC_UUID,
                      BLECharacteristic::PROPERTY_READ |
                      BLECharacteristic::PROPERTY_WRITE |
                      BLECharacteristic::PROPERTY_NOTIFY
                    );

  pService->start();
  pServer->getAdvertising()->start();
  Serial.println("BLE device ready!");
}
```

2. **Platform BLE Connection**:
   - Go to **Devices → Device Connection**
   - Select **BLE** tab
   - Click **"Scan for Devices"**
   - Select your ESP32 from the list
   - Click **"Connect"**

### Method 3: WiFi/Network Connection

1. **ESP32 WiFi Setup**:
```cpp
#include <WiFi.h>
#include <WebServer.h>

const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

WebServer server(80);

void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, password);
  
  while (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    Serial.println("Connecting to WiFi...");
  }
  
  Serial.println("WiFi connected!");
  Serial.println("IP address: " + WiFi.localIP().toString());
  
  server.on("/data", handleData);
  server.begin();
}

void handleData() {
  String json = "{";
  json += "\"temperature\":" + String(random(20, 30)) + ",";
  json += "\"humidity\":" + String(random(40, 80)) + ",";
  json += "\"status\":\"online\"";
  json += "}";
  
  server.send(200, "application/json", json);
}
```

2. **Platform Network Connection**:
   - Use **WiFi Manager** page for network configuration
   - Enter ESP32's IP address in **Network Scanner**
   - Configure data endpoints and polling intervals

## 🛠️ Advanced Features

### OTA (Over-The-Air) Updates

Enable OTA updates for wireless firmware deployment:

```cpp
#include <ArduinoOTA.h>

void setup() {
  // ... WiFi setup code ...
  
  ArduinoOTA.setHostname("ESP32-IoT-Device");
  ArduinoOTA.setPassword("your-ota-password");
  
  ArduinoOTA.onStart([]() {
    Serial.println("OTA Update Starting...");
  });
  
  ArduinoOTA.onEnd([]() {
    Serial.println("OTA Update Complete!");
  });
  
  ArduinoOTA.begin();
}

void loop() {
  ArduinoOTA.handle();
  // ... your main code ...
}
```

### GPIO Control Integration

For remote GPIO control from the platform:

```cpp
void handleGPIO() {
  if (server.hasArg("pin") && server.hasArg("value")) {
    int pin = server.arg("pin").toInt();
    int value = server.arg("value").toInt();
    
    pinMode(pin, OUTPUT);
    digitalWrite(pin, value);
    
    server.send(200, "text/plain", "GPIO " + String(pin) + " set to " + String(value));
  }
}
```

## 🔍 Troubleshooting

### Common Connection Issues

1. **Port Not Found**
   - Install ESP32 USB drivers
   - Try different USB cables
   - Check Device Manager (Windows) or `lsusb` (Linux)

2. **Permission Denied (Linux/Mac)**
   ```bash
   sudo usermod -a -G dialout $USER
   # Logout and login again
   ```

3. **Web Serial Not Working**
   - Use Chrome 89+ or Edge 89+
   - Enable "Experimental Web Platform features" in chrome://flags/
   - Ensure HTTPS connection (required for Web Serial API)

4. **BLE Connection Failed**
   - Enable Bluetooth on your computer
   - Ensure browser has Bluetooth permissions
   - Check ESP32 is advertising correctly

5. **Data Not Appearing**
   - Verify baud rate matches (115200 recommended)
   - Check serial output format matches expected patterns
   - Ensure ESP32 is sending data continuously

### Debug Commands

Test your ESP32 connection with these serial commands:

```bash
# Linux/Mac
screen /dev/ttyUSB0 115200

# Windows (PowerShell)
$port = New-Object System.IO.Ports.SerialPort COM3,115200,None,8,one
$port.Open()
$port.ReadLine()
```

## 📊 Data Format Standards

### Serial Data Format
```
TEMP:25.6
HUMIDITY:65.2
PRESSURE:1013.25
STATUS:ONLINE
GPIO:2:HIGH
```

### JSON Format (WiFi/Network)
```json
{
  "deviceId": "ESP32-12345",
  "timestamp": 1640995200,
  "sensors": {
    "temperature": 25.6,
    "humidity": 65.2,
    "pressure": 1013.25
  },
  "gpio": {
    "2": "HIGH",
    "4": "LOW"
  },
  "status": "online"
}
```

## 🚀 Next Steps

1. **Explore the Control Center**: Visit Devices → Device Manager → Control Center
2. **Monitor Data**: Use the Data Visualization page for real-time charts
3. **Code Development**: Use the Code Editor for advanced ESP32 programming
4. **Network Management**: Configure WiFi settings using the WiFi Manager

## 📞 Support

- **GitHub Issues**: Report bugs and request features
- **Documentation**: Check `/docs` folder for more guides
- **Community**: Join our Discord for community support

Happy coding with ESP32! 🎉