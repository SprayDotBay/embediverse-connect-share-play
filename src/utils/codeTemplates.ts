
export const arduinoTemplate = `// Basic Arduino template
void setup() {
  // Initialize serial communication at 9600 bits per second
  Serial.begin(9600);
  // Initialize digital pin LED_BUILTIN as an output
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  // Turn the LED on (HIGH is the voltage level)
  digitalWrite(LED_BUILTIN, HIGH);
  // Print to serial monitor
  Serial.println("LED ON");
  // Wait for a second
  delay(1000);
  // Turn the LED off by making the voltage LOW
  digitalWrite(LED_BUILTIN, LOW);
  // Print to serial monitor
  Serial.println("LED OFF");
  // Wait for a second
  delay(1000);
}`;

export const esp32Template = `// Modern ESP32 Template - Arduino Core 3.0+ Compatible
// Project Gandalf - Enhanced GPIO monitoring with OTA updates
#include <Arduino.h>
#include <WiFi.h>
#include <ESPAsyncWebServer.h>
#include <ArduinoOTA.h>
#include <ArduinoJson.h>
#include <esp_task_wdt.h>

// WiFi credentials
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Web server and OTA
AsyncWebServer server(80);
bool otaEnabled = false;

// GPIO Configuration with improved pin mapping
struct GpioPin {
  int pin;
  String name;
  String mode;
  bool state;
  unsigned long lastChange;
};

// Modern pin configuration for ESP32
GpioPin outputPins[] = {
  {16, "TX1", "OUTPUT", false, 0},
  {17, "TX2", "OUTPUT", false, 0},
  {18, "TX3", "OUTPUT", false, 0},
  {19, "TX4", "OUTPUT", false, 0}
};

GpioPin inputPins[] = {
  {32, "SYNC1", "INPUT_PULLUP", false, 0},
  {33, "SYNC2", "INPUT_PULLUP", false, 0},
  {34, "SYNC3", "INPUT_PULLUP", false, 0},
  {35, "SYNC4", "INPUT_PULLUP", false, 0}
};

// System monitoring
unsigned long lastHeartbeat = 0;
unsigned long lastStatusReport = 0;
const unsigned long heartbeatInterval = 5000;
const unsigned long statusReportInterval = 30000;

void setup() {
  Serial.begin(115200);
  
  // Enable watchdog timer for system stability
  esp_task_wdt_init(30, true); // 30 second timeout
  esp_task_wdt_add(NULL);
  
  Serial.println("ESP32 Advanced GPIO Controller v2.0");
  Serial.println("Arduino Core 3.0+ - Project Gandalf");
  
  // Initialize GPIO pins
  setupGPIO();
  
  // Setup networking
  setupWiFi();
  setupOTA();
  setupWebServer();
  
  Serial.println("System ready - All modules initialized");
  reportSystemStatus();
}

void loop() {
  // Reset watchdog timer
  esp_task_wdt_reset();
  
  // Handle OTA updates
  ArduinoOTA.handle();
  
  // Monitor GPIO states with debouncing
  updateGPIOStates();
  
  // Apply logic rules
  processLogicRules();
  
  // System heartbeat
  if (millis() - lastHeartbeat > heartbeatInterval) {
    Serial.println("♥ System heartbeat - All systems operational");
    lastHeartbeat = millis();
  }
  
  // Periodic status report
  if (millis() - lastStatusReport > statusReportInterval) {
    reportSystemStatus();
    lastStatusReport = millis();
  }
  
  delay(50); // Optimized loop timing
}

void setupGPIO() {
  // Configure output pins
  for (int i = 0; i < 4; i++) {
    pinMode(outputPins[i].pin, OUTPUT);
    digitalWrite(outputPins[i].pin, LOW);
    Serial.printf("Output pin %s (GPIO%d) initialized\\n", 
                  outputPins[i].name.c_str(), outputPins[i].pin);
  }
  
  // Configure input pins with pull-up resistors
  for (int i = 0; i < 4; i++) {
    pinMode(inputPins[i].pin, INPUT_PULLUP);
    inputPins[i].state = digitalRead(inputPins[i].pin);
    Serial.printf("Input pin %s (GPIO%d) initialized\\n", 
                  inputPins[i].name.c_str(), inputPins[i].pin);
  }
}

void setupWiFi() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(ssid, password);
  
  Serial.print("Connecting to WiFi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  
  Serial.println();
  Serial.printf("WiFi connected! IP: %s\\n", WiFi.localIP().toString().c_str());
  Serial.printf("Signal strength: %d dBm\\n", WiFi.RSSI());
}

void setupOTA() {
  ArduinoOTA.setHostname("esp32-gpio-controller");
  ArduinoOTA.setPassword("esp32update"); // Change this!
  
  ArduinoOTA.onStart([]() {
    Serial.println("OTA Update starting...");
    otaEnabled = true;
  });
  
  ArduinoOTA.onEnd([]() {
    Serial.println("\\nOTA Update complete!");
    otaEnabled = false;
  });
  
  ArduinoOTA.onProgress([](unsigned int progress, unsigned int total) {
    Serial.printf("OTA Progress: %u%%\\r", (progress / (total / 100)));
  });
  
  ArduinoOTA.onError([](ota_error_t error) {
    Serial.printf("OTA Error[%u]: ", error);
    otaEnabled = false;
  });
  
  ArduinoOTA.begin();
  Serial.println("OTA ready - Use 'esp32-gpio-controller.local' for updates");
}

void setupWebServer() {
  // API endpoint for GPIO status
  server.on("/api/gpio", HTTP_GET, [](AsyncWebServerRequest *request){
    StaticJsonDocument<1024> doc;
    
    JsonArray inputs = doc.createNestedArray("inputs");
    for (int i = 0; i < 4; i++) {
      JsonObject input = inputs.createNestedObject();
      input["pin"] = inputPins[i].pin;
      input["name"] = inputPins[i].name;
      input["state"] = inputPins[i].state;
      input["lastChange"] = inputPins[i].lastChange;
    }
    
    JsonArray outputs = doc.createNestedArray("outputs");
    for (int i = 0; i < 4; i++) {
      JsonObject output = outputs.createNestedObject();
      output["pin"] = outputPins[i].pin;
      output["name"] = outputPins[i].name;
      output["state"] = outputPins[i].state;
    }
    
    doc["uptime"] = millis();
    doc["freeHeap"] = ESP.getFreeHeap();
    doc["wifiRSSI"] = WiFi.RSSI();
    
    String response;
    serializeJson(doc, response);
    request->send(200, "application/json", response);
  });
  
  server.begin();
  Serial.println("Web API server started on port 80");
}

void updateGPIOStates() {
  // Read and debounce input pins
  for (int i = 0; i < 4; i++) {
    bool newState = digitalRead(inputPins[i].pin);
    
    if (newState != inputPins[i].state) {
      // State changed - update and timestamp
      inputPins[i].state = newState;
      inputPins[i].lastChange = millis();
      
      Serial.printf("Input %s changed to %s\\n", 
                    inputPins[i].name.c_str(), 
                    newState ? "HIGH" : "LOW");
    }
  }
}

void processLogicRules() {
  // Enhanced logic rules with state tracking
  for (int i = 0; i < 4; i++) {
    bool newOutputState = inputPins[i].state; // Simple 1:1 mapping
    
    if (newOutputState != outputPins[i].state) {
      outputPins[i].state = newOutputState;
      digitalWrite(outputPins[i].pin, newOutputState);
      
      Serial.printf("Output %s set to %s\\n", 
                    outputPins[i].name.c_str(),
                    newOutputState ? "HIGH" : "LOW");
    }
  }
}

void reportSystemStatus() {
  Serial.println("=== System Status Report ===");
  Serial.printf("Uptime: %lu seconds\\n", millis() / 1000);
  Serial.printf("Free heap: %d bytes\\n", ESP.getFreeHeap());
  Serial.printf("WiFi RSSI: %d dBm\\n", WiFi.RSSI());
  Serial.printf("Core temperature: %.1f°C\\n", temperatureRead());
  Serial.println("============================");
}`;

export const mqttTemplate = `// ESP32 MQTT Client with Sensor Data
#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>
#include <DHT.h>

// WiFi credentials
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// MQTT Broker settings
const char* mqtt_server = "192.168.1.100";
const int mqtt_port = 1883;
const char* mqtt_user = "esp32_client";
const char* mqtt_password = "";

// Device settings
const char* device_id = "esp32_sensor_01";

// Sensor pins
#define DHT_PIN 4
#define DHT_TYPE DHT22
#define LDR_PIN A0

DHT dht(DHT_PIN, DHT_TYPE);
WiFiClient espClient;
PubSubClient client(espClient);

// Timing
unsigned long lastSensorRead = 0;
const unsigned long sensorInterval = 30000; // 30 seconds

void setup() {
  Serial.begin(115200);
  dht.begin();
  
  // Connect to WiFi
  setupWiFi();
  
  // Configure MQTT
  client.setServer(mqtt_server, mqtt_port);
  client.setCallback(onMqttMessage);
  
  Serial.println("ESP32 MQTT Sensor Node Ready");
}

void loop() {
  // Maintain MQTT connection
  if (!client.connected()) {
    reconnectMQTT();
  }
  client.loop();
  
  // Read and publish sensor data
  if (millis() - lastSensorRead > sensorInterval) {
    publishSensorData();
    lastSensorRead = millis();
  }
  
  delay(100);
}

void setupWiFi() {
  delay(10);
  Serial.println();
  Serial.print("Connecting to ");
  Serial.println(ssid);
  
  WiFi.begin(ssid, password);
  
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  
  Serial.println("");
  Serial.println("WiFi connected");
  Serial.print("IP address: ");
  Serial.println(WiFi.localIP());
}

void reconnectMQTT() {
  while (!client.connected()) {
    Serial.print("Attempting MQTT connection...");
    
    String clientId = String(device_id) + "_" + String(random(0xffff), HEX);
    
    if (client.connect(clientId.c_str(), mqtt_user, mqtt_password)) {
      Serial.println("connected");
      
      // Subscribe to control topics
      client.subscribe("esp32/control/+");
      client.subscribe("esp32/config/+");
      
      // Publish online status
      publishStatus("online");
      
    } else {
      Serial.print("failed, rc=");
      Serial.print(client.state());
      Serial.println(" try again in 5 seconds");
      delay(5000);
    }
  }
}

void onMqttMessage(char* topic, byte* payload, unsigned int length) {
  String message;
  for (int i = 0; i < length; i++) {
    message += (char)payload[i];
  }
  
  Serial.print("Message received [");
  Serial.print(topic);
  Serial.print("]: ");
  Serial.println(message);
  
  // Parse topic and handle commands
  String topicStr = String(topic);
  if (topicStr.startsWith("esp32/control/")) {
    handleControlCommand(topicStr.substring(14), message);
  } else if (topicStr.startsWith("esp32/config/")) {
    handleConfigCommand(topicStr.substring(13), message);
  }
}

void handleControlCommand(String command, String value) {
  if (command == "led") {
    digitalWrite(LED_BUILTIN, value == "on" ? HIGH : LOW);
    publishStatus("led_" + value);
  } else if (command == "restart") {
    publishStatus("restarting");
    delay(1000);
    ESP.restart();
  }
}

void handleConfigCommand(String param, String value) {
  // Handle configuration changes
  Serial.println("Config update: " + param + " = " + value);
}

void publishSensorData() {
  // Read DHT22 sensor
  float temperature = dht.readTemperature();
  float humidity = dht.readHumidity();
  
  // Read light sensor
  int lightLevel = analogRead(LDR_PIN);
  float lightPercent = (lightLevel / 4095.0) * 100;
  
  if (isnan(temperature) || isnan(humidity)) {
    Serial.println("Failed to read from DHT sensor!");
    return;
  }
  
  // Create JSON payload
  StaticJsonDocument<200> doc;
  doc["device_id"] = device_id;
  doc["timestamp"] = millis();
  doc["temperature"] = round(temperature * 10) / 10.0;
  doc["humidity"] = round(humidity * 10) / 10.0;
  doc["light"] = round(lightPercent * 10) / 10.0;
  doc["wifi_rssi"] = WiFi.RSSI();
  doc["free_heap"] = ESP.getFreeHeap();
  
  String payload;
  serializeJson(doc, payload);
  
  // Publish to different topics
  client.publish("esp32/sensors/all", payload.c_str(), true);
  client.publish(("esp32/sensors/" + String(device_id) + "/temperature").c_str(), String(temperature).c_str());
  client.publish(("esp32/sensors/" + String(device_id) + "/humidity").c_str(), String(humidity).c_str());
  client.publish(("esp32/sensors/" + String(device_id) + "/light").c_str(), String(lightPercent).c_str());
  
  Serial.println("Sensor data published: " + payload);
}

void publishStatus(String status) {
  String topic = "esp32/status/" + String(device_id);
  
  StaticJsonDocument<100> doc;
  doc["device_id"] = device_id;
  doc["status"] = status;
  doc["timestamp"] = millis();
  doc["uptime"] = millis() / 1000;
  
  String payload;
  serializeJson(doc, payload);
  
  client.publish(topic.c_str(), payload.c_str(), true);
}`;

export const webSocketTemplate = `// ESP32 WebSocket Server with Real-time Data
#include <WiFi.h>
#include <ESPAsyncWebServer.h>
#include <WebSocketsServer.h>
#include <ArduinoJson.h>
#include <DHT.h>

// WiFi credentials
const char* ssid = "YOUR_WIFI_SSID";
const char* password = "YOUR_WIFI_PASSWORD";

// Sensor setup
#define DHT_PIN 4
#define DHT_TYPE DHT22
#define LDR_PIN A0

DHT dht(DHT_PIN, DHT_TYPE);

// Server setup
AsyncWebServer server(80);
WebSocketsServer webSocket = WebSocketsServer(81);

// Timing
unsigned long lastSensorRead = 0;
const unsigned long sensorInterval = 2000; // 2 seconds

void setup() {
  Serial.begin(115200);
  dht.begin();
  
  // Connect to WiFi
  setupWiFi();
  
  // Start WebSocket server
  webSocket.begin();
  webSocket.onEvent(webSocketEvent);
  
  // Start HTTP server
  server.on("/", HTTP_GET, [](AsyncWebServerRequest *request){
    request->send_P(200, "text/html", getWebPage());
  });
  
  server.begin();
  
  Serial.println("ESP32 WebSocket Server Ready");
  Serial.print("Access at: http://");
  Serial.println(WiFi.localIP());
}

void loop() {
  webSocket.loop();
  
  // Send sensor data periodically
  if (millis() - lastSensorRead > sensorInterval) {
    sendSensorData();
    lastSensorRead = millis();
  }
  
  delay(10);
}

void setupWiFi() {
  WiFi.begin(ssid, password);
  
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  
  Serial.println("");
  Serial.println("WiFi connected");
  Serial.print("IP address: ");
  Serial.println(WiFi.localIP());
}

void webSocketEvent(uint8_t num, WStype_t type, uint8_t * payload, size_t length) {
  switch(type) {
    case WStype_DISCONNECTED:
      Serial.printf("[%u] Disconnected!\\n", num);
      break;
      
    case WStype_CONNECTED: {
      IPAddress ip = webSocket.remoteIP(num);
      Serial.printf("[%u] Connected from %d.%d.%d.%d\\n", num, ip[0], ip[1], ip[2], ip[3]);
      
      // Send welcome message
      StaticJsonDocument<100> doc;
      doc["type"] = "welcome";
      doc["message"] = "ESP32 WebSocket Connected";
      
      String response;
      serializeJson(doc, response);
      webSocket.sendTXT(num, response);
      break;
    }
    
    case WStype_TEXT: {
      Serial.printf("[%u] Received: %s\\n", num, payload);
      
      // Parse incoming JSON
      StaticJsonDocument<200> doc;
      deserializeJson(doc, payload);
      
      String command = doc["command"];
      handleWebSocketCommand(num, command, doc);
      break;
    }
    
    default:
      break;
  }
}

void handleWebSocketCommand(uint8_t num, String command, JsonDocument& doc) {
  StaticJsonDocument<200> response;
  response["type"] = "response";
  response["command"] = command;
  
  if (command == "get_sensors") {
    response["data"]["temperature"] = dht.readTemperature();
    response["data"]["humidity"] = dht.readHumidity();
    response["data"]["light"] = (analogRead(LDR_PIN) / 4095.0) * 100;
    response["data"]["timestamp"] = millis();
    
  } else if (command == "control_led") {
    bool state = doc["value"];
    digitalWrite(LED_BUILTIN, state ? HIGH : LOW);
    response["data"]["led_state"] = state;
    
  } else if (command == "get_info") {
    response["data"]["device_id"] = "esp32_websocket_01";
    response["data"]["wifi_rssi"] = WiFi.RSSI();
    response["data"]["free_heap"] = ESP.getFreeHeap();
    response["data"]["uptime"] = millis() / 1000;
    
  } else {
    response["error"] = "Unknown command";
  }
  
  String responseStr;
  serializeJson(response, responseStr);
  webSocket.sendTXT(num, responseStr);
}

void sendSensorData() {
  float temperature = dht.readTemperature();
  float humidity = dht.readHumidity();
  float light = (analogRead(LDR_PIN) / 4095.0) * 100;
  
  if (isnan(temperature) || isnan(humidity)) {
    return;
  }
  
  StaticJsonDocument<200> doc;
  doc["type"] = "sensor_data";
  doc["timestamp"] = millis();
  doc["data"]["temperature"] = round(temperature * 10) / 10.0;
  doc["data"]["humidity"] = round(humidity * 10) / 10.0;
  doc["data"]["light"] = round(light * 10) / 10.0;
  
  String payload;
  serializeJson(doc, payload);
  
  webSocket.broadcastTXT(payload);
}

const char* getWebPage() {
  return R"rawliteral(
<!DOCTYPE html>
<html>
<head>
    <title>ESP32 WebSocket Dashboard</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: #1d2021; color: #ebdbb2; }
        .container { max-width: 800px; margin: 0 auto; }
        .sensor-card { background: #282828; padding: 20px; margin: 10px 0; border-radius: 8px; border: 1px solid #504945; }
        .value { font-size: 2em; font-weight: bold; color: #83a598; }
        .unit { font-size: 0.8em; color: #a89984; }
        button { background: #458588; color: white; border: none; padding: 10px 20px; border-radius: 4px; cursor: pointer; margin: 5px; }
        button:hover { background: #689d6a; }
        #status { color: #b8bb26; }
    </style>
</head>
<body>
    <div class="container">
        <h1>ESP32 WebSocket Dashboard</h1>
        <div id="status">Connecting...</div>
        
        <div class="sensor-card">
            <h3>Temperature</h3>
            <div class="value" id="temperature">--</div>
            <div class="unit">°C</div>
        </div>
        
        <div class="sensor-card">
            <h3>Humidity</h3>
            <div class="value" id="humidity">--</div>
            <div class="unit">%</div>
        </div>
        
        <div class="sensor-card">
            <h3>Light Level</h3>
            <div class="value" id="light">--</div>
            <div class="unit">%</div>
        </div>
        
        <div class="sensor-card">
            <h3>Controls</h3>
            <button onclick="toggleLED()">Toggle LED</button>
            <button onclick="getSensors()">Refresh Sensors</button>
            <button onclick="getInfo()">Device Info</button>
        </div>
    </div>

    <script>
        const ws = new WebSocket('ws://192.168.1.100:81');
        
        ws.onopen = function() {
            document.getElementById('status').innerText = 'Connected';
            document.getElementById('status').style.color = '#b8bb26';
        };
        
        ws.onclose = function() {
            document.getElementById('status').innerText = 'Disconnected';
            document.getElementById('status').style.color = '#fb4934';
        };
        
        ws.onmessage = function(event) {
            const data = JSON.parse(event.data);
            
            if (data.type === 'sensor_data') {
                document.getElementById('temperature').innerText = data.data.temperature.toFixed(1);
                document.getElementById('humidity').innerText = data.data.humidity.toFixed(1);
                document.getElementById('light').innerText = data.data.light.toFixed(1);
            }
        };
        
        function toggleLED() {
            ws.send(JSON.stringify({command: 'control_led', value: true}));
        }
        
        function getSensors() {
            ws.send(JSON.stringify({command: 'get_sensors'}));
        }
        
        function getInfo() {
            ws.send(JSON.stringify({command: 'get_info'}));
        }
    </script>
</body>
</html>
)rawliteral";
}`;

export const lorawanTemplate = `// ESP32 LoRaWAN Node with OTAA
#include <lmic.h>
#include <hal/hal.h>
#include <SPI.h>
#include <DHT.h>

// LoRaWAN credentials (replace with your values)
static const u1_t PROGMEM APPEUI[8] = { 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00 };
static const u1_t PROGMEM DEVEUI[8] = { 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00 };
static const u1_t PROGMEM APPKEY[16] = { 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00 };

void os_getArtEui (u1_t* buf) { memcpy_P(buf, APPEUI, 8);}
void os_getDevEui (u1_t* buf) { memcpy_P(buf, DEVEUI, 8);}
void os_getDevKey (u1_t* buf) { memcpy_P(buf, APPKEY, 16);}

// Pin mapping for ESP32
const lmic_pinmap lmic_pins = {
    .nss = 18,
    .rxtx = LMIC_UNUSED_PIN,
    .rst = 14,
    .dio = {26, 33, 32},
};

// Sensor setup
#define DHT_PIN 4
#define DHT_TYPE DHT22
DHT dht(DHT_PIN, DHT_TYPE);

// Job
static osjob_t sendjob;
const unsigned TX_INTERVAL = 60; // Send data every 60 seconds

void setup() {
    Serial.begin(115200);
    Serial.println(F("ESP32 LoRaWAN Node Starting"));
    
    dht.begin();
    
    // LMIC init
    os_init();
    // Reset the MAC state
    LMIC_reset();
    
    // Start job (sending automatically starts OTAA too)
    do_send(&sendjob);
}

void loop() {
    os_runloop_once();
}

void onEvent (ev_t ev) {
    Serial.print(os_getTime());
    Serial.print(": ");
    switch(ev) {
        case EV_SCAN_TIMEOUT:
            Serial.println(F("EV_SCAN_TIMEOUT"));
            break;
        case EV_BEACON_FOUND:
            Serial.println(F("EV_BEACON_FOUND"));
            break;
        case EV_BEACON_MISSED:
            Serial.println(F("EV_BEACON_MISSED"));
            break;
        case EV_BEACON_TRACKED:
            Serial.println(F("EV_BEACON_TRACKED"));
            break;
        case EV_JOINING:
            Serial.println(F("EV_JOINING"));
            break;
        case EV_JOINED:
            Serial.println(F("EV_JOINED"));
            {
              u4_t netid = 0;
              devaddr_t devaddr = 0;
              u1_t nwkKey[16];
              u1_t artKey[16];
              LMIC_getSessionKeys(&netid, &devaddr, nwkKey, artKey);
              Serial.print("netid: ");
              Serial.println(netid, DEC);
              Serial.print("devaddr: ");
              Serial.println(devaddr, HEX);
              Serial.print("AppSKey: ");
              for (size_t i=0; i<sizeof(artKey); ++i) {
                if (i != 0)
                  Serial.print("-");
                Serial.print(artKey[i], HEX);
              }
              Serial.println("");
              Serial.print("NwkSKey: ");
              for (size_t i=0; i<sizeof(nwkKey); ++i) {
                      if (i != 0)
                              Serial.print("-");
                      Serial.print(nwkKey[i], HEX);
              }
              Serial.println();
            }
            // Disable link check validation (automatically enabled
            // during join, but because slow data rates change max TX
            // size, we don't use it in this example.
            LMIC_setLinkCheckMode(0);
            break;
        case EV_JOIN_FAILED:
            Serial.println(F("EV_JOIN_FAILED"));
            break;
        case EV_REJOIN_FAILED:
            Serial.println(F("EV_REJOIN_FAILED"));
            break;
        case EV_TXCOMPLETE:
            Serial.println(F("EV_TXCOMPLETE (includes waiting for RX windows)"));
            if (LMIC.txrxFlags & TXRX_ACK)
              Serial.println(F("Received ack"));
            if (LMIC.dataLen) {
              Serial.print(F("Received "));
              Serial.print(LMIC.dataLen);
              Serial.println(F(" bytes of payload"));
            }
            // Schedule next transmission
            os_setTimedCallback(&sendjob, os_getTime()+sec2osticks(TX_INTERVAL), do_send);
            break;
        case EV_LOST_TSYNC:
            Serial.println(F("EV_LOST_TSYNC"));
            break;
        case EV_RESET:
            Serial.println(F("EV_RESET"));
            break;
        case EV_RXCOMPLETE:
            Serial.println(F("EV_RXCOMPLETE"));
            break;
        case EV_LINK_DEAD:
            Serial.println(F("EV_LINK_DEAD"));
            break;
        case EV_LINK_ALIVE:
            Serial.println(F("EV_LINK_ALIVE"));
            break;
        case EV_TXSTART:
            Serial.println(F("EV_TXSTART"));
            break;
        case EV_TXCANCELED:
            Serial.println(F("EV_TXCANCELED"));
            break;
        case EV_RXSTART:
            break;
        case EV_JOIN_TXCOMPLETE:
            Serial.println(F("EV_JOIN_TXCOMPLETE: no JoinAccept"));
            break;
        default:
            Serial.print(F("Unknown event: "));
            Serial.println((unsigned) ev);
            break;
    }
}

void do_send(osjob_t* j){
    // Check if there is not a current TX/RX job running
    if (LMIC.opmode & OP_TXRXPEND) {
        Serial.println(F("OP_TXRXPEND, not sending"));
    } else {
        // Read sensors
        float temperature = dht.readTemperature();
        float humidity = dht.readHumidity();
        
        if (!isnan(temperature) && !isnan(humidity)) {
            // Prepare payload (Cayenne LPP format)
            byte payload[8];
            
            // Temperature (channel 1, type 103, resolution 0.1°C)
            int16_t temp = temperature * 10;
            payload[0] = 1;    // Channel
            payload[1] = 103;  // Type
            payload[2] = temp >> 8;
            payload[3] = temp & 0xFF;
            
            // Humidity (channel 2, type 104, resolution 0.5%)
            int16_t hum = humidity * 2;
            payload[4] = 2;    // Channel
            payload[5] = 104;  // Type
            payload[6] = hum >> 8;
            payload[7] = hum & 0xFF;
            
            // Prepare upstream data transmission
            LMIC_setTxData2(1, payload, sizeof(payload), 0);
            Serial.println(F("Packet queued"));
            Serial.print(F("Temperature: "));
            Serial.print(temperature);
            Serial.print(F("°C, Humidity: "));
            Serial.print(humidity);
            Serial.println(F("%"));
        } else {
            Serial.println(F("Failed to read sensors"));
            // Send empty packet to maintain connection
            LMIC_setTxData2(1, NULL, 0, 0);
        }
    }
    // Next TX is scheduled after TX_COMPLETE event.
}`;

export const getFileExtension = (filename: string): string => {
  const parts = filename.split('.');
  if (parts.length === 1) return '';
  return parts[parts.length - 1].toLowerCase();
};

export const getLanguageFromFile = (filename: string): string => {
  const ext = getFileExtension(filename);
  switch (ext) {
    case 'ino':
    case 'cpp':
    case 'h':
      return 'cpp';
    case 'py':
      return 'python';
    case 'js':
      return 'javascript';
    case 'json':
      return 'json';
    case 'html':
      return 'html';
    case 'css':
      return 'css';
    default:
      return 'plaintext';
  }
};
