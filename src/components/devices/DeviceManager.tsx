
import React from "react";
import { DevicesHeader } from "./DevicesHeader";
import { DeviceTabs } from "./DeviceTabs";
import { useDeviceData } from "@/hooks/useDeviceData";

export const DeviceManager = () => {
  const {
    connectedDevices,
    availableDevices,
    handleAddDevice,
    handleSearch
  } = useDeviceData();

  return (
    <div className="flex flex-col gap-6">
      <DevicesHeader 
        onAddDevice={handleAddDevice}
        onSearch={handleSearch}
      />
      <DeviceTabs 
        connectedDevices={connectedDevices}
        availableDevices={availableDevices}
      />
    </div>
  );
};
