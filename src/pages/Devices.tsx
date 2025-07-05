
import React from "react";
import { EnhancedDeviceConnection } from "@/components/device-connect/EnhancedDeviceConnection";
import { DeviceManager } from "@/components/devices/DeviceManager";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const Devices = () => {
  return (
    <div className="container py-8">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight gruvbox-heading">Device Management</h1>
          <p className="text-muted-foreground mt-1">
            Connect and manage your ESP32 devices and sensors
          </p>
        </div>

        <Tabs defaultValue="connect" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="connect">Device Connection</TabsTrigger>
            <TabsTrigger value="manage">Device Manager</TabsTrigger>
          </TabsList>
          
          <TabsContent value="connect" className="mt-6">
            <EnhancedDeviceConnection />
          </TabsContent>
          
          <TabsContent value="manage" className="mt-6">
            <DeviceManager />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Devices;
