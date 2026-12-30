// Smart Template Engine - Project Gandalf Phase 1
// AI-powered template suggestions with hardware detection
import { useState, useCallback } from 'react';
import { toast } from '@/hooks/use-toast';

export interface HardwareProfile {
  chipset: 'ESP32' | 'ESP32-S2' | 'ESP32-S3' | 'ESP32-C3' | 'ESP32-C6' | 'ESP32-H2';
  features: string[];
  capabilities: {
    wifi: boolean;
    bluetooth: boolean;
    camera: boolean;
    usb_otg: boolean;
    zigbee: boolean;
    thread: boolean;
    matter: boolean;
    ai_acceleration: boolean;
  };
  recommended_templates: string[];
  pin_mapping: Record<string, number>;
}

export interface ProjectRequirements {
  connectivity: ('wifi' | 'bluetooth' | 'zigbee' | 'thread' | 'lora')[];
  sensors: string[];
  actuators: string[];
  protocols: ('http' | 'mqtt' | 'websocket' | 'matter' | 'modbus')[];
  features: ('camera' | 'display' | 'audio' | 'ai' | 'security')[];
  power_requirements: 'battery' | 'mains' | 'solar' | 'hybrid';
  deployment: 'indoor' | 'outdoor' | 'mobile' | 'fixed';
}

export interface TemplateRecommendation {
  template_id: string;
  name: string;
  description: string;
  compatibility_score: number;
  required_libraries: string[];
  estimated_memory: number;
  power_consumption: 'low' | 'medium' | 'high';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  features: string[];
}

// Hardware profiles database
const HARDWARE_PROFILES: Record<string, HardwareProfile> = {
  'ESP32': {
    chipset: 'ESP32',
    features: ['dual-core', 'wifi', 'bluetooth', 'touch-sensors'],
    capabilities: {
      wifi: true,
      bluetooth: true,
      camera: false,
      usb_otg: false,
      zigbee: false,
      thread: false,
      matter: false,
      ai_acceleration: false
    },
    recommended_templates: ['basic_iot', 'mqtt_sensor', 'websocket_server'],
    pin_mapping: {
      'LED_BUILTIN': 2,
      'SDA': 21,
      'SCL': 22,
      'MOSI': 23,
      'MISO': 19,
      'SCK': 18
    }
  },
  'ESP32-S3': {
    chipset: 'ESP32-S3',
    features: ['dual-core', 'wifi', 'bluetooth', 'usb-otg', 'camera', 'ai-acceleration'],
    capabilities: {
      wifi: true,
      bluetooth: true,
      camera: true,
      usb_otg: true,
      zigbee: false,
      thread: false,
      matter: true,
      ai_acceleration: true
    },
    recommended_templates: ['ai_vision', 'usb_hid', 'camera_streaming', 'edge_ai'],
    pin_mapping: {
      'LED_BUILTIN': 48,
      'USB_DM': 19,
      'USB_DP': 20,
      'CAM_XCLK': 15,
      'CAM_PCLK': 13
    }
  },
  'ESP32-C6': {
    chipset: 'ESP32-C6',
    features: ['risc-v', 'wifi6', 'bluetooth', 'thread', 'zigbee', 'matter'],
    capabilities: {
      wifi: true,
      bluetooth: true,
      camera: false,
      usb_otg: false,
      zigbee: true,
      thread: true,
      matter: true,
      ai_acceleration: false
    },
    recommended_templates: ['matter_device', 'thread_sensor', 'wifi6_node'],
    pin_mapping: {
      'LED_BUILTIN': 8,
      'BUTTON': 9,
      'SDA': 6,
      'SCL': 7
    }
  },
  'ESP32-H2': {
    chipset: 'ESP32-H2',
    features: ['risc-v', 'zigbee3', 'thread', 'matter', '802.15.4'],
    capabilities: {
      wifi: false,
      bluetooth: false,
      camera: false,
      usb_otg: false,
      zigbee: true,
      thread: true,
      matter: true,
      ai_acceleration: false
    },
    recommended_templates: ['zigbee_sensor', 'thread_border_router', 'matter_hub'],
    pin_mapping: {
      'LED_BUILTIN': 8,
      'BUTTON': 9,
      'RADIO_ANT': 2
    }
  }
};

// Template database with modern Arduino Core 3.0+ templates
const TEMPLATE_DATABASE: Record<string, TemplateRecommendation> = {
  'esp32_s3_ai_vision': {
    template_id: 'esp32_s3_ai_vision',
    name: 'ESP32-S3 AI Vision Processing',
    description: 'TensorFlow Lite Micro with camera processing for object detection',
    compatibility_score: 95,
    required_libraries: ['esp_camera', 'tensorflow_lite_micro', 'ArduinoJson'],
    estimated_memory: 85,
    power_consumption: 'high',
    difficulty: 'advanced',
    features: ['ai', 'camera', 'wifi', 'real-time-processing']
  },
  'esp32_c6_matter': {
    template_id: 'esp32_c6_matter',
    name: 'ESP32-C6 Matter/Thread Device',
    description: 'Modern IoT device with Matter and Thread support for smart home',
    compatibility_score: 98,
    required_libraries: ['Matter', 'Thread', 'WiFi'],
    estimated_memory: 45,
    power_consumption: 'medium',
    difficulty: 'intermediate',
    features: ['matter', 'thread', 'wifi6', 'smart-home']
  },
  'esp32_h2_zigbee': {
    template_id: 'esp32_h2_zigbee',
    name: 'ESP32-H2 Zigbee 3.0 Sensor',
    description: 'Professional Zigbee sensor with Thread border router capability',
    compatibility_score: 97,
    required_libraries: ['Zigbee', 'Thread'],
    estimated_memory: 35,
    power_consumption: 'low',
    difficulty: 'intermediate',
    features: ['zigbee', 'thread', 'border-router', 'low-power']
  },
  'esp32_edge_ai': {
    template_id: 'esp32_edge_ai',
    name: 'ESP32 Edge AI Processing',
    description: 'Neural network inference with ESP-DSP acceleration',
    compatibility_score: 88,
    required_libraries: ['esp_nn', 'esp_dsp', 'WebSocketsServer'],
    estimated_memory: 70,
    power_consumption: 'high',
    difficulty: 'advanced',
    features: ['ai', 'neural-networks', 'real-time', 'websocket']
  },
  'modern_mqtt_industrial': {
    template_id: 'modern_mqtt_industrial',
    name: 'Industrial MQTT with OTA',
    description: 'Industrial-grade MQTT client with secure OTA and monitoring',
    compatibility_score: 85,
    required_libraries: ['PubSubClient', 'ArduinoOTA', 'esp_ota'],
    estimated_memory: 40,
    power_consumption: 'medium',
    difficulty: 'intermediate',
    features: ['mqtt', 'ota', 'security', 'monitoring']
  }
};

export const useSmartTemplateEngine = () => {
  const [detectedHardware, setDetectedHardware] = useState<HardwareProfile | null>(null);
  const [projectRequirements, setProjectRequirements] = useState<ProjectRequirements | null>(null);
  const [recommendations, setRecommendations] = useState<TemplateRecommendation[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Detect hardware based on device information or user selection
  const detectHardware = useCallback(async (deviceInfo?: DetectedDeviceInfo): Promise<HardwareProfile | null> => {
    setIsAnalyzing(true);
    
    try {
      // If device info is provided, try to detect from that
      if (deviceInfo?.productId && deviceInfo?.vendorId) {
        // Logic to match vendor/product IDs to hardware profiles
        // This would be expanded with actual device detection
        const profile = matchDeviceToProfile(deviceInfo);
        if (profile) {
          setDetectedHardware(profile);
          toast({
            title: "Hardware Detected",
            description: `Detected ${profile.chipset} with ${profile.features.join(', ')}`,
          });
          return profile;
        }
      }
      
      // Fallback to generic ESP32
      const defaultProfile = HARDWARE_PROFILES['ESP32'];
      setDetectedHardware(defaultProfile);
      return defaultProfile;
      
    } catch (error) {
      console.error('Hardware detection failed:', error);
      return null;
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  // Generate AI-powered template recommendations
  const generateRecommendations = useCallback((
    hardware: HardwareProfile,
    requirements: ProjectRequirements
  ): TemplateRecommendation[] => {
    const scored_templates: (TemplateRecommendation & { score: number })[] = [];
    
    Object.values(TEMPLATE_DATABASE).forEach(template => {
      let score = 0;
      
      // Hardware compatibility scoring
      if (hardware.chipset === 'ESP32-S3' && template.template_id.includes('s3')) score += 30;
      if (hardware.chipset === 'ESP32-C6' && template.template_id.includes('c6')) score += 30;
      if (hardware.chipset === 'ESP32-H2' && template.template_id.includes('h2')) score += 30;
      
      // Feature matching
      requirements.features.forEach(feature => {
        if (template.features.includes(feature)) score += 20;
      });
      
      // Connectivity matching
      requirements.connectivity.forEach(conn => {
        if (template.features.includes(conn)) score += 15;
        if (conn === 'wifi' && hardware.capabilities.wifi) score += 10;
        if (conn === 'bluetooth' && hardware.capabilities.bluetooth) score += 10;
        if (conn === 'zigbee' && hardware.capabilities.zigbee) score += 15;
        if (conn === 'thread' && hardware.capabilities.thread) score += 15;
      });
      
      // Protocol matching
      requirements.protocols.forEach(protocol => {
        if (template.features.includes(protocol)) score += 10;
      });
      
      // Power consumption alignment
      if (requirements.power_requirements === 'battery' && template.power_consumption === 'low') score += 15;
      if (requirements.power_requirements === 'mains' && template.power_consumption === 'high') score += 10;
      
      scored_templates.push({ ...template, score });
    });
    
    // Sort by score and return top recommendations
    return scored_templates
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map(({ score, ...template }) => template);
  }, []);

  // Smart project analysis
  const analyzeProject = useCallback(async (requirements: ProjectRequirements) => {
    setIsAnalyzing(true);
    setProjectRequirements(requirements);
    
    try {
      const hardware = detectedHardware || await detectHardware();
      if (!hardware) {
        throw new Error('Could not detect hardware');
      }
      
      const recs = generateRecommendations(hardware, requirements);
      setRecommendations(recs);
      
      toast({
        title: "Project Analysis Complete",
        description: `Generated ${recs.length} template recommendations`,
      });
      
    } catch (error) {
      console.error('Project analysis failed:', error);
      toast({
        title: "Analysis Failed",
        description: "Could not analyze project requirements",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  }, [detectedHardware, detectHardware, generateRecommendations]);

  // Get hardware-specific pin suggestions
  const getPinSuggestions = useCallback((hardware: HardwareProfile, usage: string): number[] => {
    const suggestions: number[] = [];
    
    switch (usage) {
      case 'i2c':
        suggestions.push(hardware.pin_mapping['SDA'] || 21, hardware.pin_mapping['SCL'] || 22);
        break;
      case 'spi':
        suggestions.push(
          hardware.pin_mapping['MOSI'] || 23,
          hardware.pin_mapping['MISO'] || 19,
          hardware.pin_mapping['SCK'] || 18
        );
        break;
      case 'led':
        suggestions.push(hardware.pin_mapping['LED_BUILTIN'] || 2);
        break;
      case 'camera':
        if (hardware.capabilities.camera) {
          suggestions.push(hardware.pin_mapping['CAM_XCLK'] || 15);
        }
        break;
    }
    
    return suggestions.filter(pin => pin !== undefined);
  }, []);

  // Get compatibility warnings
  const getCompatibilityWarnings = useCallback((
    hardware: HardwareProfile,
    requirements: ProjectRequirements
  ): string[] => {
    const warnings: string[] = [];
    
    if (requirements.connectivity.includes('wifi') && !hardware.capabilities.wifi) {
      warnings.push('Selected hardware does not support WiFi');
    }
    
    if (requirements.features.includes('camera') && !hardware.capabilities.camera) {
      warnings.push('Selected hardware does not support camera');
    }
    
    if (requirements.connectivity.includes('zigbee') && !hardware.capabilities.zigbee) {
      warnings.push('Selected hardware does not support Zigbee');
    }
    
    return warnings;
  }, []);

  return {
    // State
    detectedHardware,
    projectRequirements,
    recommendations,
    isAnalyzing,
    
    // Actions
    detectHardware,
    analyzeProject,
    generateRecommendations,
    
    // Utilities
    getPinSuggestions,
    getCompatibilityWarnings,
    
    // Data
    HARDWARE_PROFILES,
    TEMPLATE_DATABASE
  };
};

// Helper function to match device info to hardware profile
interface DetectedDeviceInfo {
  vendorId?: number;
  productId?: number;
}

function matchDeviceToProfile(deviceInfo: DetectedDeviceInfo): HardwareProfile | null {
  // This would contain actual device detection logic
  // Based on vendor ID, product ID, device strings, etc.
  
  const knownDevices = {
    // ESP32-S3 devices
    '0x303A:0x1001': 'ESP32-S3',
    '0x303A:0x8001': 'ESP32-S3',
    
    // ESP32-C6 devices  
    '0x303A:0x4001': 'ESP32-C6',
    
    // ESP32-H2 devices
    '0x303A:0x5001': 'ESP32-H2',
    
    // Generic ESP32
    '0x10C4:0xEA60': 'ESP32',
    '0x1A86:0x7523': 'ESP32'
  };
  
  const deviceKey = `0x${deviceInfo.vendorId?.toString(16).toUpperCase()}:0x${deviceInfo.productId?.toString(16).toUpperCase()}`;
  const chipset = knownDevices[deviceKey];
  
  return chipset ? HARDWARE_PROFILES[chipset] : null;
}