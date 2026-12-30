
import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Wifi, 
  WifiOff, 
  Usb, 
  CheckCircle, 
  AlertTriangle, 
  Loader2,
  ExternalLink,
  HelpCircle
} from "lucide-react";
import { useSerialPort } from "@/hooks/useSerialPort";

export const EnhancedDeviceConnection: React.FC = () => {
  const serialPort = useSerialPort();
  const [showHelp, setShowHelp] = useState(false);
  const [connectionProgress, setConnectionProgress] = useState(0);

  const getConnectionStatus = () => {
    if (serialPort.isConnected) return "connected";
    if (serialPort.isScanning) return "scanning";
    if (serialPort.connectionAttempts > 0) return "attempting";
    return "disconnected";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "connected": return "text-green-success";
      case "scanning": 
      case "attempting": return "text-blue-deep";
      default: return "text-muted-foreground";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "connected": return <CheckCircle className="h-5 w-5 text-green-success" />;
      case "scanning": 
      case "attempting": return <Loader2 className="h-5 w-5 animate-spin text-blue-deep" />;
      default: return <WifiOff className="h-5 w-5 text-muted-foreground" />;
    }
  };

  const handleConnect = async () => {
    setConnectionProgress(0);
    const interval = setInterval(() => {
      setConnectionProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 10;
      });
    }, 200);

    const success = await serialPort.connect();
    clearInterval(interval);
    setConnectionProgress(success ? 100 : 0);
  };

  const status = getConnectionStatus();

  return (
    <div className="space-y-4">
      <Card className="border-gruvbox-bg2">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 gruvbox-heading">
              {getStatusIcon(status)}
              ESP32 Connection
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant={serialPort.isConnected ? "default" : "secondary"}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </Badge>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowHelp(!showHelp)}
              >
                <HelpCircle className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Connection Progress */}
          {(status === "scanning" || status === "attempting") && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Connecting...</span>
                <span>{connectionProgress}%</span>
              </div>
              <Progress value={connectionProgress} className="h-2" />
            </div>
          )}

          {/* Device List */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium gruvbox-text">Available Devices</span>
              <Button
                variant="outline"
                size="sm"
                onClick={serialPort.scanPorts}
                disabled={serialPort.isScanning || serialPort.isConnected}
              >
                {serialPort.isScanning ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Scan"
                )}
              </Button>
            </div>
            
            {serialPort.availablePorts.length > 0 ? (
              <div className="space-y-2">
                {serialPort.availablePorts.map((port, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 border border-gruvbox-bg2 rounded-md hover:bg-gruvbox-bg1 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Usb className="h-4 w-4 text-gruvbox-blue" />
                      <div>
                        <p className="font-medium gruvbox-text">{port.path}</p>
                        <p className="text-xs text-muted-foreground">
                          {port.manufacturer || "Unknown Device"}
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      onClick={handleConnect}
                      disabled={serialPort.isConnected || serialPort.isInSandbox}
                    >
                      {serialPort.isInSandbox ? "Deploy to Connect" : "Connect"}
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Usb className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No devices found</p>
                <p className="text-sm">Connect your ESP32 and click Scan</p>
              </div>
            )}
          </div>

          {/* Connection Actions */}
          {serialPort.isConnected && (
            <div className="flex gap-2 pt-2 border-t border-gruvbox-bg2">
              <Button variant="outline" size="sm" className="flex-1">
                View Data
              </Button>
              <Button variant="outline" size="sm" className="flex-1">
                Console
              </Button>
              <Button 
                variant="destructive" 
                size="sm" 
                onClick={serialPort.disconnect}
              >
                Disconnect
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Help Section */}
      {showHelp && (
        <Card className="border-gruvbox-bg2">
          <CardHeader>
            <CardTitle className="text-lg gruvbox-heading">Connection Help</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <h4 className="font-medium gruvbox-text">Troubleshooting Steps:</h4>
              <ol className="list-decimal list-inside text-sm space-y-1 text-muted-foreground">
                <li>Ensure ESP32 is connected via USB cable</li>
                <li>Check that drivers are installed for your ESP32</li>
                <li>Close other applications using the serial port</li>
                <li>Try a different USB port or cable</li>
                <li>Reset your ESP32 device</li>
              </ol>
            </div>
            
            {serialPort.isInSandbox && (
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  <p className="mb-2">Real device connection requires deployment:</p>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => window.open('https://docs.lovable.dev/', '_blank')}
                  >
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Deploy Guide
                  </Button>
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      )}

      {/* Error Display */}
      {serialPort.lastError && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {serialPort.lastError}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};
