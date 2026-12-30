
import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GitBranch, Wifi } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

export const QuickConnect: React.FC = () => {
  const [gitUrl, setGitUrl] = useState("");
  const [serverAddress, setServerAddress] = useState("");
  const [isConnecting, setIsConnecting] = useState<'git' | 'server' | null>(null);

  const handleGitConnect = async () => {
    if (!gitUrl.trim()) return;
    setIsConnecting('git');
    // Simulate connection delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsConnecting(null);
  };

  const handleServerConnect = async () => {
    if (!serverAddress.trim()) return;
    setIsConnecting('server');
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsConnecting(null);
  };

  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <GitBranch className="h-5 w-5 text-primary" />
          Quick Connect
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div>
            <label 
              htmlFor="git-url"
              className="text-sm font-medium mb-2 block"
            >
              Git Repository URL
            </label>
            <Input 
              id="git-url"
              value={gitUrl}
              onChange={(e) => setGitUrl(e.target.value)}
              placeholder="https://github.com/user/esp32-project.git"
              disabled={isConnecting === 'git'}
              aria-describedby="git-url-help"
            />
            <p id="git-url-help" className="text-xs text-muted-foreground mt-1">
              Import an existing ESP32 project from GitHub
            </p>
          </div>
          
          <div>
            <label 
              htmlFor="server-address"
              className="text-sm font-medium mb-2 block"
            >
              Device IP Address
            </label>
            <Input 
              id="server-address"
              value={serverAddress}
              onChange={(e) => setServerAddress(e.target.value)}
              placeholder="192.168.1.100"
              disabled={isConnecting === 'server'}
              aria-describedby="server-help"
            />
            <p id="server-help" className="text-xs text-muted-foreground mt-1">
              Connect to an ESP32 device on your network
            </p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Button 
            onClick={handleGitConnect}
            disabled={!gitUrl.trim() || isConnecting !== null}
            className="flex items-center gap-2 transition-all duration-300"
            aria-label="Connect to Git repository"
          >
            {isConnecting === 'git' ? (
              <LoadingSpinner size="sm" />
            ) : (
              <GitBranch className="h-4 w-4" />
            )}
            {isConnecting === 'git' ? 'Connecting...' : 'Connect Git'}
          </Button>
          <Button 
            variant="secondary" 
            onClick={handleServerConnect}
            disabled={!serverAddress.trim() || isConnecting !== null}
            className="flex items-center gap-2 transition-all duration-300"
            aria-label="Connect to ESP32 device"
          >
            {isConnecting === 'server' ? (
              <LoadingSpinner size="sm" />
            ) : (
              <Wifi className="h-4 w-4" />
            )}
            {isConnecting === 'server' ? 'Connecting...' : 'Connect Device'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
