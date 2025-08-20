// Modern ESP32 Templates with Arduino Core 3.0+ Support
// Project Gandalf - Phase 1: Advanced Hardware & Core Compatibility

export const esp32S3Template = `// ESP32-S3 Advanced Template with USB-OTG and Native USB
// Arduino Core 3.0+ with ESP32-S3 specific features
#include <Arduino.h>
#include <WiFi.h>
#include <ESPAsyncWebServer.h>
#include <USB.h>
#include <USBHIDKeyboard.h>
#include <esp_camera.h>

// ESP32-S3 USB Configuration
USBHIDKeyboard keyboard;

// Camera pins for ESP32-S3-CAM
#define PWDN_GPIO_NUM     -1
#define RESET_GPIO_NUM    -1
#define XCLK_GPIO_NUM     15
#define SIOD_GPIO_NUM     4
#define SIOC_GPIO_NUM     5
#define Y9_GPIO_NUM       16
#define Y8_GPIO_NUM       17
#define Y7_GPIO_NUM       18
#define Y6_GPIO_NUM       12
#define Y5_GPIO_NUM       10
#define Y4_GPIO_NUM       8
#define Y3_GPIO_NUM       9
#define Y2_GPIO_NUM       11
#define VSYNC_GPIO_NUM    6
#define HREF_GPIO_NUM     7
#define PCLK_GPIO_NUM     13

// Web server
AsyncWebServer server(80);

void setup() {
  Serial.begin(115200);
  
  // Initialize USB stack
  USB.begin();
  keyboard.begin();
  
  // Initialize camera
  camera_config_t config;
  config.ledc_channel = LEDC_CHANNEL_0;
  config.ledc_timer = LEDC_TIMER_0;
  config.pin_d0 = Y2_GPIO_NUM;
  config.pin_d1 = Y3_GPIO_NUM;
  config.pin_d2 = Y4_GPIO_NUM;
  config.pin_d3 = Y5_GPIO_NUM;
  config.pin_d4 = Y6_GPIO_NUM;
  config.pin_d5 = Y7_GPIO_NUM;
  config.pin_d6 = Y8_GPIO_NUM;
  config.pin_d7 = Y9_GPIO_NUM;
  config.pin_xclk = XCLK_GPIO_NUM;
  config.pin_pclk = PCLK_GPIO_NUM;
  config.pin_vsync = VSYNC_GPIO_NUM;
  config.pin_href = HREF_GPIO_NUM;
  config.pin_sscb_sda = SIOD_GPIO_NUM;
  config.pin_sscb_scl = SIOC_GPIO_NUM;
  config.pin_pwdn = PWDN_GPIO_NUM;
  config.pin_reset = RESET_GPIO_NUM;
  config.xclk_freq_hz = 20000000;
  config.pixel_format = PIXFORMAT_JPEG;
  
  // Initialize camera
  esp_err_t err = esp_camera_init(&config);
  if (err != ESP_OK) {
    Serial.printf("Camera init failed with error 0x%x", err);
    return;
  }
  
  // Setup WiFi
  WiFi.begin("YOUR_WIFI_SSID", "YOUR_WIFI_PASSWORD");
  while (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    Serial.println("Connecting to WiFi...");
  }
  
  Serial.print("Camera Stream Ready! Go to: http://");
  Serial.println(WiFi.localIP());
  
  // Web server endpoints
  server.on("/", HTTP_GET, [](AsyncWebServerRequest *request){
    request->send_P(200, "text/html", camera_index_html);
  });
  
  server.on("/capture", HTTP_GET, [](AsyncWebServerRequest *request){
    camera_fb_t *fb = esp_camera_fb_get();
    if (!fb) {
      request->send(500, "text/plain", "Camera capture failed");
      return;
    }
    
    request->send_P(200, "image/jpeg", (const char*)fb->buf, fb->len);
    esp_camera_fb_return(fb);
  });
  
  server.begin();
  Serial.println("ESP32-S3 Advanced IoT Node Ready!");
}

void loop() {
  // USB HID functionality example
  if (Serial.available()) {
    String command = Serial.readStringUntil('\\n');
    if (command == "type_hello") {
      keyboard.print("Hello from ESP32-S3!");
    }
  }
  
  delay(100);
}

const char camera_index_html[] PROGMEM = R"rawliteral(
<!DOCTYPE html>
<html>
<head>
  <title>ESP32-S3 Camera</title>
  <style>
    body { font-family: Arial, sans-serif; text-align: center; background: #1d2021; color: #ebdbb2; }
    .container { max-width: 800px; margin: 0 auto; padding: 20px; }
    img { max-width: 100%; border-radius: 8px; }
    .btn { background: #458588; color: white; border: none; padding: 10px 20px; border-radius: 4px; cursor: pointer; margin: 5px; }
    .btn:hover { background: #689d6a; }
  </style>
</head>
<body>
  <div class="container">
    <h1>ESP32-S3 Advanced Camera</h1>
    <img id="photo" src="/capture" />
    <br>
    <button class="btn" onclick="location.reload();">Refresh</button>
    <button class="btn" onclick="capturePhoto();">Capture</button>
  </div>
  <script>
    function capturePhoto() {
      document.getElementById('photo').src = '/capture?' + Date.now();
    }
    setInterval(capturePhoto, 1000);
  </script>
</body>
</html>
)rawliteral";`;

export const esp32C6Template = `// ESP32-C6 RISC-V Template with WiFi 6 and Matter Support
// Arduino Core 3.0+ with Thread/Zigbee capabilities
#include <Arduino.h>
#include <WiFi.h>
#include <Matter.h>
#include <Thread.h>
#include <ArduinoJson.h>

// Matter device configuration
MatterColorLight matter_light;

// Thread network configuration
ThreadNetworkCredentials thread_creds = {
  .network_name = "MyThreadNetwork",
  .extended_pan_id = {0x11, 0x11, 0x11, 0x11, 0x22, 0x22, 0x22, 0x22},
  .network_key = {0x00, 0x11, 0x22, 0x33, 0x44, 0x55, 0x66, 0x77, 0x88, 0x99, 0xaa, 0xbb, 0xcc, 0xdd, 0xee, 0xff},
  .pan_id = 0x1234,
  .channel = 15
};

// GPIO definitions for ESP32-C6
#define LED_PIN 8
#define BUTTON_PIN 9
#define SENSOR_PIN 4

void setup() {
  Serial.begin(115200);
  
  // GPIO setup
  pinMode(LED_PIN, OUTPUT);
  pinMode(BUTTON_PIN, INPUT_PULLUP);
  pinMode(SENSOR_PIN, INPUT);
  
  Serial.println("ESP32-C6 Matter/Thread Device Starting...");
  
  // Initialize Matter
  Matter.begin();
  matter_light.begin();
  
  // Set Matter device info
  matter_light.setProductName("ESP32-C6 Smart Light");
  matter_light.setVendorName("Lovable ESP32");
  matter_light.setSerialNumber("ESP32C6-001");
  
  // Initialize Thread
  Thread.begin();
  Thread.setNetworkCredentials(thread_creds);
  
  // Setup WiFi for commissioning
  WiFi.begin("YOUR_WIFI_SSID", "YOUR_WIFI_PASSWORD");
  while (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    Serial.println("Connecting to WiFi for Matter commissioning...");
  }
  
  Serial.println("Ready for Matter commissioning!");
  Serial.print("Setup code: ");
  Serial.println(Matter.getSetupCode());
  Serial.print("Manual pairing code: ");
  Serial.println(Matter.getManualPairingCode());
}

void loop() {
  // Handle Matter events
  Matter.loop();
  
  // Handle button press
  static bool last_button_state = HIGH;
  bool current_button_state = digitalRead(BUTTON_PIN);
  
  if (last_button_state == HIGH && current_button_state == LOW) {
    // Button pressed - toggle light
    bool current_state = matter_light.getOnOff();
    matter_light.setOnOff(!current_state);
    digitalWrite(LED_PIN, !current_state);
    
    Serial.println(current_state ? "Light OFF" : "Light ON");
  }
  last_button_state = current_button_state;
  
  // Read sensor and update via Thread
  int sensor_value = analogRead(SENSOR_PIN);
  static unsigned long last_sensor_report = 0;
  
  if (millis() - last_sensor_report > 30000) { // Report every 30 seconds
    StaticJsonDocument<200> sensor_data;
    sensor_data["device_id"] = "esp32c6_sensor_01";
    sensor_data["sensor_value"] = sensor_value;
    sensor_data["timestamp"] = millis();
    
    String payload;
    serializeJson(sensor_data, payload);
    
    // Send via Thread network
    Thread.publish("sensors/environment", payload.c_str());
    
    last_sensor_report = millis();
  }
  
  delay(100);
}`;

export const esp32H2Template = `// ESP32-H2 Zigbee 3.0 and Thread Border Router Template
// Arduino Core 3.0+ with IEEE 802.15.4 radio
#include <Arduino.h>
#include <Zigbee.h>
#include <Thread.h>
#include <esp_zigbee.h>

// Zigbee device configuration
ZigbeeTemperatureSensor zigbee_sensor;

// Thread Border Router configuration
ThreadBorderRouter thread_br;

// Sensor pins
#define TEMP_SENSOR_PIN 4
#define STATUS_LED_PIN 8

void setup() {
  Serial.begin(115200);
  
  pinMode(STATUS_LED_PIN, OUTPUT);
  pinMode(TEMP_SENSOR_PIN, INPUT);
  
  Serial.println("ESP32-H2 Zigbee/Thread Hub Starting...");
  
  // Initialize Zigbee End Device
  Zigbee.begin(ZIGBEE_END_DEVICE);
  zigbee_sensor.begin();
  
  // Set Zigbee device attributes
  zigbee_sensor.setManufacturerName("Lovable ESP32");
  zigbee_sensor.setModelIdentifier("ESP32-H2-TEMP");
  zigbee_sensor.setSwVersion("1.0.0");
  
  // Initialize Thread Border Router capability
  thread_br.begin();
  thread_br.enableBorderRouter(true);
  
  // Join Zigbee network
  Serial.println("Searching for Zigbee network...");
  while (!Zigbee.connected()) {
    digitalWrite(STATUS_LED_PIN, !digitalRead(STATUS_LED_PIN));
    delay(500);
  }
  
  digitalWrite(STATUS_LED_PIN, HIGH);
  Serial.println("Connected to Zigbee network!");
  Serial.print("Short Address: 0x");
  Serial.println(Zigbee.getShortAddress(), HEX);
}

void loop() {
  // Handle Zigbee events
  Zigbee.loop();
  
  // Handle Thread Border Router
  thread_br.loop();
  
  // Read temperature sensor and report via Zigbee
  static unsigned long last_report = 0;
  if (millis() - last_report > 60000) { // Report every minute
    float temperature = readTemperature();
    
    // Report to Zigbee coordinator
    zigbee_sensor.reportTemperature(temperature * 100); // Zigbee expects centidegrees
    
    Serial.print("Temperature reported: ");
    Serial.print(temperature);
    Serial.println("°C");
    
    last_report = millis();
  }
  
  // Handle any incoming Zigbee commands
  if (Zigbee.available()) {
    ZigbeeMessage msg = Zigbee.read();
    handleZigbeeCommand(msg);
  }
  
  delay(100);
}

float readTemperature() {
  // Simulate temperature reading - replace with actual sensor code
  int raw = analogRead(TEMP_SENSOR_PIN);
  float voltage = raw * (3.3 / 4095.0);
  return (voltage - 0.5) * 100; // Example TMP36 conversion
}

void handleZigbeeCommand(ZigbeeMessage msg) {
  Serial.print("Received Zigbee command: ");
  Serial.print("Cluster: 0x");
  Serial.print(msg.cluster, HEX);
  Serial.print(", Command: 0x");
  Serial.println(msg.command, HEX);
  
  switch (msg.cluster) {
    case 0x0006: // On/Off cluster
      if (msg.command == 0x01) { // On command
        digitalWrite(STATUS_LED_PIN, HIGH);
        Serial.println("LED turned ON via Zigbee");
      } else if (msg.command == 0x00) { // Off command
        digitalWrite(STATUS_LED_PIN, LOW);
        Serial.println("LED turned OFF via Zigbee");
      }
      break;
      
    case 0x0402: // Temperature measurement cluster
      // Respond with current temperature
      float temp = readTemperature();
      zigbee_sensor.reportTemperature(temp * 100);
      break;
  }
}`;

export const aiVisionTemplate = `// ESP32-S3 AI Vision Processing Template
// Arduino Core 3.0+ with TensorFlow Lite Micro
#include <Arduino.h>
#include <WiFi.h>
#include <esp_camera.h>
#include <tensorflow/lite/micro/micro_interpreter.h>
#include <tensorflow/lite/micro/micro_mutable_op_resolver.h>
#include <tensorflow/lite/micro/system_setup.h>
#include <tensorflow/lite/schema/schema_generated.h>

// AI Model (include your tflite model here)
extern const unsigned char model_tflite[];
extern const int model_tflite_len;

// TensorFlow Lite Micro setup
const tflite::Model* model = nullptr;
tflite::MicroInterpreter* interpreter = nullptr;
TfLiteTensor* input = nullptr;
TfLiteTensor* output = nullptr;

// Memory allocation for model
constexpr int kTensorArenaSize = 100 * 1024; // 100KB
alignas(16) uint8_t tensor_arena[kTensorArenaSize];

// Camera configuration for ESP32-S3
camera_config_t camera_config = {
  .pin_pwdn = -1,
  .pin_reset = -1,
  .pin_xclk = 15,
  .pin_sscb_sda = 4,
  .pin_sscb_scl = 5,
  .pin_d7 = 16,
  .pin_d6 = 17,
  .pin_d5 = 18,
  .pin_d4 = 12,
  .pin_d3 = 10,
  .pin_d2 = 8,
  .pin_d1 = 9,
  .pin_d0 = 11,
  .pin_vsync = 6,
  .pin_href = 7,
  .pin_pclk = 13,
  .xclk_freq_hz = 20000000,
  .ledc_timer = LEDC_TIMER_0,
  .ledc_channel = LEDC_CHANNEL_0,
  .pixel_format = PIXFORMAT_RGB565,
  .frame_size = FRAMESIZE_96X96, // Small size for AI processing
  .jpeg_quality = 12,
  .fb_count = 1,
  .grab_mode = CAMERA_GRAB_WHEN_EMPTY
};

void setup() {
  Serial.begin(115200);
  
  // Initialize TensorFlow Lite Micro
  tflite::InitializeTarget();
  
  // Load the model
  model = tflite::GetModel(model_tflite);
  if (model->version() != TFLITE_SCHEMA_VERSION) {
    Serial.println("Model schema version mismatch!");
    return;
  }
  
  // Create resolver for operations
  static tflite::MicroMutableOpResolver<10> resolver;
  resolver.AddConv2D();
  resolver.AddDepthwiseConv2D();
  resolver.AddFullyConnected();
  resolver.AddSoftmax();
  resolver.AddReshape();
  resolver.AddQuantize();
  resolver.AddDequantize();
  
  // Create interpreter
  static tflite::MicroInterpreter static_interpreter(
    model, resolver, tensor_arena, kTensorArenaSize);
  interpreter = &static_interpreter;
  
  // Allocate tensors
  TfLiteStatus allocate_status = interpreter->AllocateTensors();
  if (allocate_status != kTfLiteOk) {
    Serial.println("Tensor allocation failed!");
    return;
  }
  
  // Get input and output tensors
  input = interpreter->input(0);
  output = interpreter->output(0);
  
  // Initialize camera
  esp_err_t err = esp_camera_init(&camera_config);
  if (err != ESP_OK) {
    Serial.printf("Camera init failed: 0x%x", err);
    return;
  }
  
  Serial.println("ESP32-S3 AI Vision System Ready!");
  Serial.printf("Input shape: %d x %d x %d\\n", 
    input->dims->data[1], input->dims->data[2], input->dims->data[3]);
}

void loop() {
  // Capture image
  camera_fb_t *fb = esp_camera_fb_get();
  if (!fb) {
    Serial.println("Camera capture failed");
    delay(1000);
    return;
  }
  
  // Preprocess image for AI model
  preprocessImage(fb->buf, fb->len);
  
  // Run inference
  TfLiteStatus invoke_status = interpreter->Invoke();
  if (invoke_status != kTfLiteOk) {
    Serial.println("Inference failed!");
    esp_camera_fb_return(fb);
    return;
  }
  
  // Process results
  processResults();
  
  // Return frame buffer
  esp_camera_fb_return(fb);
  
  delay(2000); // Process every 2 seconds
}

void preprocessImage(uint8_t* image_data, size_t len) {
  // Convert and resize image to model input format
  // This is a simplified example - implement proper image preprocessing
  
  int8_t* input_data = input->data.int8;
  
  // Copy and normalize pixel data (example for RGB565 to int8)
  for (int i = 0; i < input->bytes; i++) {
    if (i < len) {
      input_data[i] = (int8_t)((image_data[i] - 128));
    } else {
      input_data[i] = 0;
    }
  }
}

void processResults() {
  // Get output probabilities
  int8_t* output_data = output->data.int8;
  
  // Find class with highest probability
  int max_index = 0;
  int8_t max_value = output_data[0];
  
  for (int i = 1; i < output->dims->data[1]; i++) {
    if (output_data[i] > max_value) {
      max_value = output_data[i];
      max_index = i;
    }
  }
  
  // Print results
  Serial.printf("Detected class: %d, confidence: %d\\n", max_index, max_value);
  
  // Add your class labels here
  const char* class_names[] = {"person", "car", "bicycle", "dog", "cat"};
  if (max_index < 5) {
    Serial.printf("Object detected: %s\\n", class_names[max_index]);
  }
}`;

export const edgeAiTemplate = `// ESP32 Edge AI with ESP-IDF AI Toolkit
// Arduino Core 3.0+ with Neural Network Processing
#include <Arduino.h>
#include <WiFi.h>
#include <WebSocketsServer.h>
#include <ArduinoJson.h>
#include <esp_nn.h>
#include <esp_dsp.h>

// Neural network parameters
#define INPUT_SIZE 64
#define HIDDEN_SIZE 32  
#define OUTPUT_SIZE 3
#define BATCH_SIZE 1

// Network weights and biases (simplified example)
float input_weights[INPUT_SIZE * HIDDEN_SIZE];
float hidden_weights[HIDDEN_SIZE * OUTPUT_SIZE];
float hidden_bias[HIDDEN_SIZE];
float output_bias[OUTPUT_SIZE];

// Intermediate buffers
float input_buffer[INPUT_SIZE];
float hidden_buffer[HIDDEN_SIZE];
float output_buffer[OUTPUT_SIZE];

// Sensor data
#define NUM_SENSORS 8
int sensor_pins[NUM_SENSORS] = {32, 33, 34, 35, 36, 39, 25, 26};
float sensor_data[NUM_SENSORS];

// WebSocket server for real-time monitoring
WebSocketsServer webSocket = WebSocketsServer(81);

void setup() {
  Serial.begin(115200);
  
  // Initialize sensor pins
  for (int i = 0; i < NUM_SENSORS; i++) {
    pinMode(sensor_pins[i], INPUT);
  }
  
  // Initialize neural network weights (normally loaded from flash)
  initializeNetwork();
  
  // Setup WiFi
  WiFi.begin("YOUR_WIFI_SSID", "YOUR_WIFI_PASSWORD");
  while (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    Serial.println("Connecting to WiFi...");
  }
  
  // Start WebSocket server
  webSocket.begin();
  webSocket.onEvent(webSocketEvent);
  
  Serial.println("ESP32 Edge AI System Ready!");
  Serial.print("Monitor at: ws://");
  Serial.print(WiFi.localIP());
  Serial.println(":81");
}

void loop() {
  webSocket.loop();
  
  // Read sensors
  readSensors();
  
  // Prepare input for neural network
  prepareNetworkInput();
  
  // Run neural network inference
  float* predictions = runInference();
  
  // Process and send results
  processAndSendResults(predictions);
  
  delay(1000); // Run inference every second
}

void readSensors() {
  for (int i = 0; i < NUM_SENSORS; i++) {
    int raw_value = analogRead(sensor_pins[i]);
    sensor_data[i] = raw_value / 4095.0; // Normalize to 0-1
  }
}

void prepareNetworkInput() {
  // Feature engineering from sensor data
  // Example: include raw values, moving averages, derivatives
  
  for (int i = 0; i < NUM_SENSORS; i++) {
    input_buffer[i] = sensor_data[i];
  }
  
  // Add computed features
  for (int i = NUM_SENSORS; i < INPUT_SIZE; i++) {
    input_buffer[i] = 0.0; // Placeholder for additional features
  }
  
  // Apply DSP operations using ESP-DSP
  dsps_fft2r_sc16_ae32(input_buffer, INPUT_SIZE);
}

float* runInference() {
  // Forward pass through neural network
  
  // Input to hidden layer
  for (int i = 0; i < HIDDEN_SIZE; i++) {
    hidden_buffer[i] = hidden_bias[i];
    for (int j = 0; j < INPUT_SIZE; j++) {
      hidden_buffer[i] += input_buffer[j] * input_weights[j * HIDDEN_SIZE + i];
    }
    // ReLU activation
    hidden_buffer[i] = fmax(0.0, hidden_buffer[i]);
  }
  
  // Hidden to output layer
  for (int i = 0; i < OUTPUT_SIZE; i++) {
    output_buffer[i] = output_bias[i];
    for (int j = 0; j < HIDDEN_SIZE; j++) {
      output_buffer[i] += hidden_buffer[j] * hidden_weights[j * OUTPUT_SIZE + i];
    }
  }
  
  // Softmax activation for output
  applySoftmax(output_buffer, OUTPUT_SIZE);
  
  return output_buffer;
}

void applySoftmax(float* input, int size) {
  float max_val = input[0];
  for (int i = 1; i < size; i++) {
    if (input[i] > max_val) max_val = input[i];
  }
  
  float sum = 0.0;
  for (int i = 0; i < size; i++) {
    input[i] = exp(input[i] - max_val);
    sum += input[i];
  }
  
  for (int i = 0; i < size; i++) {
    input[i] /= sum;
  }
}

void processAndSendResults(float* predictions) {
  // Find predicted class
  int predicted_class = 0;
  float max_confidence = predictions[0];
  
  for (int i = 1; i < OUTPUT_SIZE; i++) {
    if (predictions[i] > max_confidence) {
      max_confidence = predictions[i];
      predicted_class = i;
    }
  }
  
  // Create JSON response
  StaticJsonDocument<512> doc;
  doc["timestamp"] = millis();
  doc["predicted_class"] = predicted_class;
  doc["confidence"] = max_confidence;
  
  JsonArray sensor_array = doc.createNestedArray("sensors");
  for (int i = 0; i < NUM_SENSORS; i++) {
    sensor_array.add(sensor_data[i]);
  }
  
  JsonArray predictions_array = doc.createNestedArray("predictions");
  for (int i = 0; i < OUTPUT_SIZE; i++) {
    predictions_array.add(predictions[i]);
  }
  
  String response;
  serializeJson(doc, response);
  
  // Send to all WebSocket clients
  webSocket.broadcastTXT(response);
  
  // Print to serial
  Serial.printf("Class: %d, Confidence: %.2f\\n", predicted_class, max_confidence);
}

void initializeNetwork() {
  // Initialize with random weights (normally loaded from trained model)
  for (int i = 0; i < INPUT_SIZE * HIDDEN_SIZE; i++) {
    input_weights[i] = random(-100, 100) / 100.0;
  }
  
  for (int i = 0; i < HIDDEN_SIZE * OUTPUT_SIZE; i++) {
    hidden_weights[i] = random(-100, 100) / 100.0;
  }
  
  for (int i = 0; i < HIDDEN_SIZE; i++) {
    hidden_bias[i] = random(-50, 50) / 100.0;
  }
  
  for (int i = 0; i < OUTPUT_SIZE; i++) {
    output_bias[i] = random(-50, 50) / 100.0;
  }
}

void webSocketEvent(uint8_t num, WStype_t type, uint8_t * payload, size_t length) {
  switch(type) {
    case WStype_DISCONNECTED:
      Serial.printf("[%u] Disconnected\\n", num);
      break;
      
    case WStype_CONNECTED:
      Serial.printf("[%u] Connected\\n", num);
      break;
      
    case WStype_TEXT:
      Serial.printf("[%u] Received: %s\\n", num, payload);
      break;
      
    default:
      break;
  }
}`;