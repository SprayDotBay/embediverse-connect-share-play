import React from 'react';
import { HardwareSimulator } from '@/components/code-editor/HardwareSimulator';

const HardwareSimulation = () => {
  return (
    <div className="container py-8">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Hardware Simulation</h1>
          <p className="text-muted-foreground mt-1">
            Test your ESP32 projects with virtual hardware components
          </p>
        </div>
        
        <HardwareSimulator />
      </div>
    </div>
  );
};

export default HardwareSimulation;