
import { toast } from "@/hooks/use-toast";
import { esp32Template, mqttTemplate, webSocketTemplate, lorawanTemplate } from "@/utils/codeTemplates";
import { esp32S3Template, esp32C6Template, esp32H2Template, aiVisionTemplate, edgeAiTemplate } from "@/utils/modernEsp32Templates";
import { FileItem } from "@/types/fileExplorer";

type UseProjectTemplatesProps = {
  setFileContents?: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  handleFileSelect?: (file: FileItem) => void;
};

export const useProjectTemplates = ({ setFileContents, handleFileSelect }: UseProjectTemplatesProps = {}) => {
  // Create new ESP32 project with GPIO monitoring
  const handleCreateEsp32Project = () => {
    if (setFileContents) {
      setFileContents(prev => ({
        ...prev,
        "src/main.ino": esp32Template
      }));
    }
    
    if (handleFileSelect) {
      const mainInoFile = {
        name: "main.ino",
        type: "file" as const,
        path: "src/main.ino",
      };
      
      handleFileSelect(mainInoFile);
    }
    
    toast({
      title: "ESP32 Project Created",
      description: "New ESP32 project with GPIO monitoring has been created.",
    });
  };

  // Create MQTT sensor project
  const handleCreateMqttProject = () => {
    if (setFileContents) {
      setFileContents(prev => ({
        ...prev,
        "src/mqtt_sensor.ino": mqttTemplate,
        "src/config.h": `// MQTT Configuration
#ifndef CONFIG_H
#define CONFIG_H

// WiFi Configuration
#define WIFI_SSID "YOUR_WIFI_SSID"
#define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"

// MQTT Configuration
#define MQTT_SERVER "192.168.1.100"
#define MQTT_PORT 1883
#define MQTT_USER "esp32_client"
#define MQTT_PASSWORD ""

// Device Configuration
#define DEVICE_ID "esp32_sensor_01"
#define SENSOR_INTERVAL 30000  // 30 seconds

#endif`,
        "README.md": `# ESP32 MQTT Sensor Project

This project implements an ESP32-based MQTT sensor node that publishes temperature, humidity, and light sensor data.

## Features
- WiFi connectivity
- MQTT client with auto-reconnect
- DHT22 temperature/humidity sensor
- Light sensor (LDR)
- Remote control via MQTT commands
- JSON payload format

## Required Libraries
- WiFi
- PubSubClient
- ArduinoJson
- DHT sensor library

## Pin Configuration
- DHT22: GPIO 4
- LDR: A0
- Built-in LED for status

## MQTT Topics
- Publish: esp32/sensors/all, esp32/sensors/{device_id}/temperature
- Subscribe: esp32/control/+, esp32/config/+

## Setup
1. Update WiFi credentials in config.h
2. Configure MQTT broker settings
3. Install required libraries
4. Upload to ESP32
`
      }));
    }
    
    if (handleFileSelect) {
      const mqttFile = {
        name: "mqtt_sensor.ino",
        type: "file" as const,
        path: "src/mqtt_sensor.ino",
      };
      
      handleFileSelect(mqttFile);
    }
    
    toast({
      title: "MQTT Project Created",
      description: "New ESP32 MQTT sensor project with configuration files created.",
    });
  };

  // Create WebSocket project
  const handleCreateWebSocketProject = () => {
    if (setFileContents) {
      setFileContents(prev => ({
        ...prev,
        "src/websocket_server.ino": webSocketTemplate,
        "src/web_dashboard.h": `// Web Dashboard HTML
#ifndef WEB_DASHBOARD_H
#define WEB_DASHBOARD_H

const char* WEB_DASHBOARD = R"rawliteral(
<!DOCTYPE html>
<html>
<head>
    <title>ESP32 WebSocket Dashboard</title>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <style>
        body { 
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0; padding: 20px; background: #1d2021; color: #ebdbb2; 
        }
        .container { max-width: 1200px; margin: 0 auto; }
        .header { text-align: center; margin-bottom: 40px; }
        .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; }
        .card { 
            background: #282828; padding: 20px; border-radius: 12px; 
            border: 1px solid #504945; box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        }
        .sensor-value { font-size: 2.5em; font-weight: bold; color: #83a598; margin: 10px 0; }
        .sensor-unit { font-size: 0.9em; color: #a89984; }
        .status { padding: 8px 16px; border-radius: 20px; font-size: 0.8em; display: inline-block; }
        .status.connected { background: #b8bb26; color: #1d2021; }
        .status.disconnected { background: #fb4934; color: white; }
        .controls { margin-top: 20px; }
        .btn { 
            background: #458588; color: white; border: none; padding: 12px 24px; 
            border-radius: 6px; cursor: pointer; margin: 5px; font-size: 14px;
            transition: background 0.2s;
        }
        .btn:hover { background: #689d6a; }
        .btn.secondary { background: #d79921; }
        .btn.secondary:hover { background: #fabd2f; }
        .chart-container { height: 200px; margin: 20px 0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>ESP32 IoT Dashboard</h1>
            <div class="status" id="connectionStatus">Connecting...</div>
        </div>
        
        <div class="grid">
            <div class="card">
                <h3>Temperature</h3>
                <div class="sensor-value" id="temperature">--</div>
                <div class="sensor-unit">°C</div>
            </div>
            
            <div class="card">
                <h3>Humidity</h3>
                <div class="sensor-value" id="humidity">--</div>
                <div class="sensor-unit">%</div>
            </div>
            
            <div class="card">
                <h3>Light Level</h3>
                <div class="sensor-value" id="light">--</div>
                <div class="sensor-unit">%</div>
            </div>
            
            <div class="card">
                <h3>Device Controls</h3>
                <div class="controls">
                    <button class="btn" onclick="toggleLED()">Toggle LED</button>
                    <button class="btn secondary" onclick="getSensors()">Refresh Data</button>
                    <button class="btn secondary" onclick="getDeviceInfo()">Device Info</button>
                </div>
                <div id="deviceInfo" style="margin-top: 15px; font-size: 0.8em; color: #a89984;"></div>
            </div>
        </div>
    </div>

    <script>
        let ws;
        let reconnectInterval;
        
        function connectWebSocket() {
            ws = new WebSocket('ws://' + window.location.hostname + ':81');
            
            ws.onopen = function() {
                console.log('WebSocket connected');
                document.getElementById('connectionStatus').textContent = 'Connected';
                document.getElementById('connectionStatus').className = 'status connected';
                clearInterval(reconnectInterval);
            };
            
            ws.onclose = function() {
                console.log('WebSocket disconnected');
                document.getElementById('connectionStatus').textContent = 'Disconnected';
                document.getElementById('connectionStatus').className = 'status disconnected';
                
                // Auto-reconnect
                reconnectInterval = setInterval(connectWebSocket, 5000);
            };
            
            ws.onmessage = function(event) {
                const data = JSON.parse(event.data);
                
                if (data.type === 'sensor_data') {
                    document.getElementById('temperature').textContent = data.data.temperature.toFixed(1);
                    document.getElementById('humidity').textContent = data.data.humidity.toFixed(1);
                    document.getElementById('light').textContent = data.data.light.toFixed(1);
                } else if (data.type === 'response' && data.command === 'get_info') {
                    const info = data.data;
                    document.getElementById('deviceInfo').innerHTML = 
                        'Device: ' + info.device_id + '<br>' +
                        'WiFi: ' + info.wifi_rssi + ' dBm<br>' +
                        'Uptime: ' + Math.floor(info.uptime / 60) + ' min';
                }
            };
        }
        
        function toggleLED() { ws.send(JSON.stringify({command: 'control_led', value: true})); }
        function getSensors() { ws.send(JSON.stringify({command: 'get_sensors'})); }
        function getDeviceInfo() { ws.send(JSON.stringify({command: 'get_info'})); }
        
        // Initialize connection
        connectWebSocket();
    </script>
</body>
</html>
)rawliteral";

#endif`
      }));
    }
    
    if (handleFileSelect) {
      const wsFile = {
        name: "websocket_server.ino",
        type: "file" as const,
        path: "src/websocket_server.ino",
      };
      
      handleFileSelect(wsFile);
    }
    
    toast({
      title: "WebSocket Project Created",
      description: "New ESP32 WebSocket server project with dashboard created.",
    });
  };

  // Create LoRaWAN project
  const handleCreateLoRaWanProject = () => {
    if (setFileContents) {
      setFileContents(prev => ({
        ...prev,
        "src/lorawan_node.ino": lorawanTemplate,
        "src/lorawan_keys.h": `// LoRaWAN Keys Configuration
#ifndef LORAWAN_KEYS_H
#define LORAWAN_KEYS_H

// Replace with your actual keys from The Things Network or other provider
// APPEUI (Application EUI) - 8 bytes in reverse order
static const u1_t PROGMEM APPEUI[8] = { 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00 };

// DEVEUI (Device EUI) - 8 bytes in reverse order  
static const u1_t PROGMEM DEVEUI[8] = { 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00 };

// APPKEY (Application Key) - 16 bytes
static const u1_t PROGMEM APPKEY[16] = { 
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 
    0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00 
};

#endif`,
        "README.md": `# ESP32 LoRaWAN Sensor Node

This project creates a LoRaWAN sensor node using ESP32 and RFM95/SX1276 LoRa module.

## Features
- OTAA (Over-The-Air Activation)
- Cayenne LPP payload format
- DHT22 temperature/humidity sensor
- Low power operation
- Configurable transmission interval

## Hardware Requirements
- ESP32 development board
- RFM95/SX1276 LoRa module
- DHT22 temperature/humidity sensor
- Connecting wires

## Pin Connections
- NSS (CS): GPIO 18
- RST: GPIO 14  
- DIO0: GPIO 26
- DIO1: GPIO 33
- DIO2: GPIO 32
- MOSI: GPIO 23
- MISO: GPIO 19
- SCK: GPIO 5

## Setup
1. Register device on The Things Network or your LoRaWAN provider
2. Update keys in lorawan_keys.h
3. Install required libraries (LMIC, DHT)
4. Configure pin mapping for your board
5. Upload to ESP32

## Required Libraries
- MCCI LoRaWAN LMIC library
- DHT sensor library

## Payload Format
Uses Cayenne LPP format for easy integration with IoT platforms.
`
      }));
    }
    
    if (handleFileSelect) {
      const loraFile = {
        name: "lorawan_node.ino",
        type: "file" as const,
        path: "src/lorawan_node.ino",
      };
      
      handleFileSelect(loraFile);
    }
    
    toast({
      title: "LoRaWAN Project Created",
      description: "New ESP32 LoRaWAN sensor node project with configuration created.",
    });
  };

  // Create ESP32-S3 AI Vision project
  const handleCreateEsp32S3Project = () => {
    if (setFileContents) {
      setFileContents(prev => ({
        ...prev,
        "src/esp32_s3_vision.ino": esp32S3Template,
        "README.md": `# ESP32-S3 AI Vision Project

Modern ESP32-S3 project with camera and AI capabilities.

## Features
- USB-OTG support with HID keyboard
- Camera streaming and capture
- Advanced GPIO control
- WiFi connectivity
- Web interface

## Hardware Requirements
- ESP32-S3 development board
- Camera module (OV2640 or similar)
- USB cable

## Setup
1. Connect camera module to ESP32-S3
2. Update WiFi credentials
3. Upload to ESP32-S3
4. Access web interface at device IP
`
      }));
    }
    
    if (handleFileSelect) {
      const s3File = {
        name: "esp32_s3_vision.ino",
        type: "file" as const,
        path: "src/esp32_s3_vision.ino",
      };
      handleFileSelect(s3File);
    }
    
    toast({
      title: "ESP32-S3 Project Created",
      description: "Advanced ESP32-S3 project with AI vision capabilities created.",
    });
  };

  // Create ESP32-C6 Matter/Thread project
  const handleCreateEsp32C6Project = () => {
    if (setFileContents) {
      setFileContents(prev => ({
        ...prev,
        "src/esp32_c6_matter.ino": esp32C6Template,
        "README.md": `# ESP32-C6 Matter/Thread Device

Next-generation IoT device with Matter and Thread support.

## Features
- WiFi 6 connectivity
- Matter device support
- Thread network capability
- RISC-V architecture
- Smart home integration

## Setup
1. Configure WiFi credentials
2. Set up Matter commissioning
3. Join Thread network
4. Commission with Matter controller
`
      }));
    }
    
    if (handleFileSelect) {
      const c6File = {
        name: "esp32_c6_matter.ino",
        type: "file" as const,
        path: "src/esp32_c6_matter.ino",
      };
      handleFileSelect(c6File);
    }
    
    toast({
      title: "ESP32-C6 Project Created",
      description: "Modern Matter/Thread project for ESP32-C6 created.",
    });
  };

  // Create ESP32-H2 Zigbee project
  const handleCreateEsp32H2Project = () => {
    if (setFileContents) {
      setFileContents(prev => ({
        ...prev,
        "src/esp32_h2_zigbee.ino": esp32H2Template,
        "README.md": `# ESP32-H2 Zigbee 3.0 Hub

Professional Zigbee sensor with Thread border router capability.

## Features
- Zigbee 3.0 end device
- Thread border router
- IEEE 802.15.4 radio
- Low power operation
- RISC-V architecture

## Setup
1. Configure Zigbee network credentials
2. Set up Thread border router
3. Join Zigbee network
4. Configure sensor reporting
`
      }));
    }
    
    if (handleFileSelect) {
      const h2File = {
        name: "esp32_h2_zigbee.ino",
        type: "file" as const,
        path: "src/esp32_h2_zigbee.ino",
      };
      handleFileSelect(h2File);
    }
    
    toast({
      title: "ESP32-H2 Project Created",
      description: "Professional Zigbee/Thread project for ESP32-H2 created.",
    });
  };

  // Create AI Vision Processing project
  const handleCreateAiVisionProject = () => {
    if (setFileContents) {
      setFileContents(prev => ({
        ...prev,
        "src/ai_vision.ino": aiVisionTemplate,
        "README.md": `# ESP32-S3 AI Vision Processing

TensorFlow Lite Micro integration for real-time AI inference.

## Features
- TensorFlow Lite Micro
- Camera image processing
- Real-time AI inference
- Object detection/classification
- Model optimization

## Requirements
- ESP32-S3 with PSRAM
- Camera module
- Pre-trained TensorFlow Lite model
- TensorFlow Lite Micro library

## Setup
1. Install TensorFlow Lite Micro library
2. Convert your model to TensorFlow Lite format
3. Update model data in code
4. Configure camera settings
5. Upload and test
`
      }));
    }
    
    if (handleFileSelect) {
      const aiFile = {
        name: "ai_vision.ino",
        type: "file" as const,
        path: "src/ai_vision.ino",
      };
      handleFileSelect(aiFile);
    }
    
    toast({
      title: "AI Vision Project Created",
      description: "Advanced AI vision processing project with TensorFlow Lite created.",
    });
  };

  // Create Edge AI Processing project
  const handleCreateEdgeAiProject = () => {
    if (setFileContents) {
      setFileContents(prev => ({
        ...prev,
        "src/edge_ai.ino": edgeAiTemplate,
        "README.md": `# ESP32 Edge AI Processing

Neural network inference with ESP-DSP acceleration.

## Features
- Custom neural network implementation
- ESP-DSP optimization
- Multi-sensor data fusion
- Real-time inference
- WebSocket monitoring

## Libraries Required
- ESP-DSP
- ESP-NN
- WebSocketsServer
- ArduinoJson

## Setup
1. Install required libraries
2. Configure sensor inputs
3. Train and optimize neural network
4. Update network weights in code
5. Test and deploy
`
      }));
    }
    
    if (handleFileSelect) {
      const edgeAiFile = {
        name: "edge_ai.ino",
        type: "file" as const,
        path: "src/edge_ai.ino",
      };
      handleFileSelect(edgeAiFile);
    }
    
    toast({
      title: "Edge AI Project Created",
      description: "Advanced edge AI processing project with neural networks created.",
    });
  };

  return {
    // Original templates
    handleCreateEsp32Project,
    handleCreateMqttProject,
    handleCreateWebSocketProject,
    handleCreateLoRaWanProject,
    
    // Modern ESP32 templates - Project Gandalf
    handleCreateEsp32S3Project,
    handleCreateEsp32C6Project,
    handleCreateEsp32H2Project,
    handleCreateAiVisionProject,
    handleCreateEdgeAiProject
  };
};
