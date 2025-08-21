// PlatformIO Integration Hook - Project Gandalf Phase 2
import { useState, useCallback } from 'react';
import { toast } from '@/hooks/use-toast';

export interface PlatformIOProject {
  name: string;
  framework: 'arduino' | 'esp-idf' | 'simba' | 'pumbaa';
  platform: 'espressif32' | 'espressif8266' | 'atmelavr' | 'atmelsam';
  board: string;
  libraries: PlatformIOLibrary[];
  build_flags: string[];
  monitor_speed: number;
}

export interface PlatformIOLibrary {
  name: string;
  version: string;
  author: string;
  description: string;
  keywords: string[];
  repository: string;
  compatibility: string[];
  dependencies: string[];
}

export interface BuildConfiguration {
  environment: string;
  platform: string;
  framework: string;
  board: string;
  build_flags: string[];
  lib_deps: string[];
  monitor_speed: number;
  upload_protocol?: string;
  debug_tool?: string;
}

const POPULAR_LIBRARIES: PlatformIOLibrary[] = [
  {
    name: 'WiFi',
    version: '2.0.0',
    author: 'Arduino',
    description: 'ESP32 WiFi library with advanced features',
    keywords: ['wifi', 'esp32', 'networking'],
    repository: 'https://github.com/espressif/arduino-esp32',
    compatibility: ['espressif32'],
    dependencies: []
  },
  {
    name: 'AsyncTCP',
    version: '1.1.4',
    author: 'ESPAsyncTCP',
    description: 'Asynchronous TCP library for ESP32',
    keywords: ['tcp', 'async', 'esp32'],
    repository: 'https://github.com/me-no-dev/AsyncTCP',
    compatibility: ['espressif32'],
    dependencies: []
  },
  {
    name: 'ArduinoJson',
    version: '7.0.4',
    author: 'Benoit Blanchon',
    description: 'JSON library for embedded C++',
    keywords: ['json', 'parser', 'embedded'],
    repository: 'https://github.com/bblanchon/ArduinoJson',
    compatibility: ['*'],
    dependencies: []
  },
  {
    name: 'PubSubClient',
    version: '2.8.0',
    author: 'Nick OLeary',
    description: 'MQTT client for Arduino-compatible hardware',
    keywords: ['mqtt', 'iot', 'messaging'],
    repository: 'https://github.com/knolleary/pubsubclient',
    compatibility: ['*'],
    dependencies: []
  },
  {
    name: 'ESP32Servo',
    version: '3.0.5',
    author: 'John K. Bennett',
    description: 'Servo control library for ESP32',
    keywords: ['servo', 'pwm', 'esp32'],
    repository: 'https://github.com/jkb-git/ESP32Servo',
    compatibility: ['espressif32'],
    dependencies: []
  }
];

const BOARD_DEFINITIONS = {
  'esp32dev': {
    name: 'ESP32 Dev Module',
    platform: 'espressif32',
    framework: 'arduino',
    cpu_frequency: '240MHz',
    flash_size: '4MB',
    ram_size: '320KB'
  },
  'esp32-s3-devkitc-1': {
    name: 'ESP32-S3-DevKitC-1',
    platform: 'espressif32',
    framework: 'arduino',
    cpu_frequency: '240MHz',
    flash_size: '8MB',
    ram_size: '512KB'
  },
  'esp32-c6-devkitc-1': {
    name: 'ESP32-C6-DevKitC-1',
    platform: 'espressif32',
    framework: 'arduino',
    cpu_frequency: '160MHz',
    flash_size: '8MB',
    ram_size: '512KB'
  }
};

export const usePlatformIO = () => {
  const [currentProject, setCurrentProject] = useState<PlatformIOProject | null>(null);
  const [availableLibraries, setAvailableLibraries] = useState<PlatformIOLibrary[]>(POPULAR_LIBRARIES);
  const [isGenerating, setIsGenerating] = useState(false);
  const [buildConfig, setBuildConfig] = useState<BuildConfiguration | null>(null);

  // Generate PlatformIO project structure
  const generateProject = useCallback(async (config: Partial<PlatformIOProject>): Promise<string> => {
    setIsGenerating(true);
    
    try {
      const project: PlatformIOProject = {
        name: config.name || 'esp32_project',
        framework: config.framework || 'arduino',
        platform: config.platform || 'espressif32',
        board: config.board || 'esp32dev',
        libraries: config.libraries || [],
        build_flags: config.build_flags || [],
        monitor_speed: config.monitor_speed || 115200
      };

      // Generate platformio.ini content
      const platformioIni = generatePlatformIOConfig(project);
      
      // Generate main.cpp content
      const mainCpp = generateMainCpp(project);
      
      // Generate lib folder structure
      const libStructure = generateLibStructure(project.libraries);

      setCurrentProject(project);
      
      toast({
        title: "PlatformIO Project Generated",
        description: `Created ${project.name} with ${project.libraries.length} libraries`,
      });

      return platformioIni;
      
    } catch (error) {
      console.error('Failed to generate PlatformIO project:', error);
      toast({
        title: "Generation Failed",
        description: "Could not generate PlatformIO project structure",
        variant: "destructive",
      });
      throw error;
    } finally {
      setIsGenerating(false);
    }
  }, []);

  // Search and install libraries
  const searchLibraries = useCallback(async (query: string): Promise<PlatformIOLibrary[]> => {
    // Simulate library search (in real implementation, this would call PlatformIO API)
    const filtered = POPULAR_LIBRARIES.filter(lib => 
      lib.name.toLowerCase().includes(query.toLowerCase()) ||
      lib.description.toLowerCase().includes(query.toLowerCase()) ||
      lib.keywords.some(keyword => keyword.toLowerCase().includes(query.toLowerCase()))
    );
    
    return filtered;
  }, []);

  // Add library to project
  const addLibrary = useCallback((library: PlatformIOLibrary) => {
    if (!currentProject) return;
    
    const updatedProject = {
      ...currentProject,
      libraries: [...currentProject.libraries.filter(lib => lib.name !== library.name), library]
    };
    
    setCurrentProject(updatedProject);
    
    toast({
      title: "Library Added",
      description: `Added ${library.name} v${library.version} to project`,
    });
  }, [currentProject]);

  // Remove library from project
  const removeLibrary = useCallback((libraryName: string) => {
    if (!currentProject) return;
    
    const updatedProject = {
      ...currentProject,
      libraries: currentProject.libraries.filter(lib => lib.name !== libraryName)
    };
    
    setCurrentProject(updatedProject);
    
    toast({
      title: "Library Removed",
      description: `Removed ${libraryName} from project`,
    });
  }, [currentProject]);

  // Generate build configuration
  const generateBuildConfig = useCallback((project: PlatformIOProject): BuildConfiguration => {
    const config: BuildConfiguration = {
      environment: 'esp32dev',
      platform: project.platform,
      framework: project.framework,
      board: project.board,
      build_flags: [
        '-DCORE_DEBUG_LEVEL=4',
        '-DBOARD_HAS_PSRAM',
        ...project.build_flags
      ],
      lib_deps: project.libraries.map(lib => `${lib.name}@${lib.version}`),
      monitor_speed: project.monitor_speed,
      upload_protocol: 'esptool',
      debug_tool: 'esp-prog'
    };

    setBuildConfig(config);
    return config;
  }, []);

  // Multi-target deployment support
  const generateMultiTargetConfig = useCallback((targets: string[]): string => {
    const configs = targets.map(target => {
      const board = BOARD_DEFINITIONS[target as keyof typeof BOARD_DEFINITIONS];
      if (!board) return '';

      return `
[env:${target}]
platform = ${board.platform}
board = ${target}
framework = ${board.framework}
monitor_speed = 115200
build_flags = 
    -DCORE_DEBUG_LEVEL=4
    -DTARGET_${target.toUpperCase().replace(/-/g, '_')}
`;
    }).join('\n');

    return `; Multi-target PlatformIO configuration
; Generated by Project Gandalf

[platformio]
default_envs = ${targets[0]}

${configs}`;
  }, []);

  return {
    // State
    currentProject,
    availableLibraries,
    isGenerating,
    buildConfig,
    
    // Actions
    generateProject,
    searchLibraries,
    addLibrary,
    removeLibrary,
    generateBuildConfig,
    generateMultiTargetConfig,
    
    // Data
    POPULAR_LIBRARIES,
    BOARD_DEFINITIONS
  };
};

// Helper functions
function generatePlatformIOConfig(project: PlatformIOProject): string {
  return `; PlatformIO Project Configuration File
; Generated by Project Gandalf
;
;   Build options: build flags, source filter
;   Upload options: custom upload port, speed and extra flags
;   Library options: dependencies, extra library storages
;   Advanced options: extra scripting
;
; Please visit documentation for the other options and examples
; https://docs.platformio.org/page/projectconf.html

[env:${project.board}]
platform = ${project.platform}
board = ${project.board}
framework = ${project.framework}
monitor_speed = ${project.monitor_speed}

; Build flags
build_flags = 
    -DCORE_DEBUG_LEVEL=4
    -DPROJECT_NAME="${project.name}"
    ${project.build_flags.map(flag => `    ${flag}`).join('\n')}

; Library dependencies
lib_deps = 
    ${project.libraries.map(lib => `    ${lib.name}@${lib.version}`).join('\n')}

; Upload settings
upload_protocol = esptool
upload_speed = 921600

; Monitor settings
monitor_filters = esp32_exception_decoder
`;
}

function generateMainCpp(project: PlatformIOProject): string {
  return `/**
 * ${project.name}
 * Generated by Project Gandalf
 * Framework: ${project.framework}
 * Platform: ${project.platform}
 */

#include <Arduino.h>
${project.libraries.map(lib => `#include <${lib.name}.h>`).join('\n')}

// Setup function - runs once
void setup() {
    Serial.begin(${project.monitor_speed});
    delay(1000);
    
    Serial.println("=================================");
    Serial.println("Project: ${project.name}");
    Serial.println("Generated by Project Gandalf");
    Serial.println("=================================");
    
    // Initialize your code here
}

// Main loop function - runs repeatedly
void loop() {
    // Your main code here
    
    delay(1000);
}
`;
}

function generateLibStructure(libraries: PlatformIOLibrary[]): Record<string, string> {
  const structure: Record<string, string> = {};
  
  libraries.forEach(lib => {
    structure[`lib/${lib.name}/library.json`] = JSON.stringify({
      name: lib.name,
      version: lib.version,
      description: lib.description,
      keywords: lib.keywords,
      repository: lib.repository,
      authors: [{ name: lib.author }],
      license: "MIT",
      dependencies: lib.dependencies.map(dep => ({ name: dep }))
    }, null, 2);
  });
  
  return structure;
}