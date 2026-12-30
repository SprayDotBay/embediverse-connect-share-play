
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { RefreshCw, Usb, AlertTriangle, ExternalLink } from "lucide-react";

interface SerialPortSelectorProps {
  onConnect: (port: string) => void;
  isScanning: boolean;
  onStartScan: () => void;
  ports: Array<{
    path: string;
    manufacturer?: string;
    productId?: string;
    vendorId?: string;
  }>;
}

export const SerialPortSelector: React.FC<SerialPortSelectorProps> = ({
  onConnect,
  isScanning,
  onStartScan,
  ports
}) => {
  const isInSandbox = window.location.hostname.includes('lovableproject.com') || 
                     window.location.hostname.includes('localhost');

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-2 flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Serial Ports</CardTitle>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={onStartScan}
          disabled={isScanning}
        >
          <RefreshCw className={`mr-2 h-4 w-4 ${isScanning ? 'animate-spin' : ''}`} />
          {isScanning ? 'Scanning...' : 'Scan Ports'}
        </Button>
      </CardHeader>
      <CardContent className="flex-1 overflow-auto p-0">
        {isInSandbox && (
          <div className="p-4">
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription className="space-y-2">
                <p>ESP32 connection is restricted in the Lovable sandbox environment.</p>
                <p className="text-sm">To connect your ESP32 device:</p>
                <ol className="text-sm list-decimal list-inside space-y-1 ml-2">
                  <li>Deploy this app using the "Publish" button</li>
                  <li>Or export to GitHub and run locally</li>
                  <li>Use Chrome, Edge, or Opera browser</li>
                  <li>Connect your ESP32 via USB</li>
                </ol>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="mt-2"
                  onClick={() => window.open('https://docs.lovable.dev/', '_blank')}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Deploy Guide
                </Button>
              </AlertDescription>
            </Alert>
          </div>
        )}
        
        {ports.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-4">
            <Usb className="h-10 w-10 mb-2" />
            <p className="text-center">
              {isInSandbox 
                ? "Mock ESP32 devices shown. Deploy app to connect real devices."
                : "No serial ports found. Connect a device and click Scan Ports."
              }
            </p>
          </div>
        ) : (
          <div className="p-4 space-y-2">
            {ports.map((port) => (
              <div 
                key={port.path}
                className={`p-3 border rounded-md flex items-center justify-between transition-colors ${
                  isInSandbox 
                    ? 'bg-muted/30 cursor-not-allowed opacity-60' 
                    : 'hover:bg-muted/50 cursor-pointer'
                }`}
                onClick={() => !isInSandbox && onConnect(port.path)}
              >
                <div className="flex items-center">
                  <Usb className="h-5 w-5 mr-3 text-primary" />
                  <div>
                    <p className="font-medium">{port.path}</p>
                    <p className="text-xs text-muted-foreground">
                      {port.manufacturer || 'Unknown'} 
                      {port.vendorId && port.productId && ` (VID: ${port.vendorId}, PID: ${port.productId})`}
                    </p>
                  </div>
                </div>
                <Button 
                  size="sm" 
                  disabled={isInSandbox}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!isInSandbox) onConnect(port.path);
                  }}
                >
                  {isInSandbox ? 'Deploy to Connect' : 'Connect'}
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
