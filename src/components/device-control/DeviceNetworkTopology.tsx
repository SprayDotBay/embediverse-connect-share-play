import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Wifi, 
  Router, 
  Smartphone, 
  Monitor, 
  Bluetooth,
  Cable,
  RefreshCw,
  Network,
  Signal,
  Globe
} from 'lucide-react';
import { ConnectedDevice } from './UnifiedControlPanel';

interface NetworkNode {
  id: string;
  name: string;
  type: 'device' | 'router' | 'gateway' | 'computer' | 'phone';
  ipAddress?: string;
  macAddress?: string;
  signalStrength?: number;
  connectionType: 'wifi' | 'ethernet' | 'bluetooth' | 'serial';
  isOnline: boolean;
  lastSeen: Date;
  position: { x: number; y: number };
}

interface NetworkConnection {
  from: string;
  to: string;
  type: 'wifi' | 'ethernet' | 'bluetooth' | 'serial';
  strength: number;
  latency?: number;
}

interface DeviceNetworkTopologyProps {
  devices: ConnectedDevice[];
  selectedDevice: ConnectedDevice;
}

export const DeviceNetworkTopology: React.FC<DeviceNetworkTopologyProps> = ({ 
  devices, 
  selectedDevice 
}) => {
  const [networkNodes, setNetworkNodes] = useState<NetworkNode[]>([]);
  const [connections, setConnections] = useState<NetworkConnection[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  // Initialize network topology
  useEffect(() => {
    const initializeNetwork = () => {
      const nodes: NetworkNode[] = [
        // Router/Gateway
        {
          id: 'router-main',
          name: 'Home Router',
          type: 'router',
          ipAddress: '192.168.1.1',
          macAddress: 'AA:BB:CC:DD:EE:01',
          connectionType: 'ethernet',
          isOnline: true,
          lastSeen: new Date(),
          position: { x: 400, y: 200 }
        },
        
        // Computer/Host
        {
          id: 'computer-host',
          name: 'Development PC',
          type: 'computer',
          ipAddress: '192.168.1.10',
          macAddress: 'AA:BB:CC:DD:EE:02',
          connectionType: 'wifi',
          isOnline: true,
          lastSeen: new Date(),
          position: { x: 200, y: 100 }
        },
        
        // Phone
        {
          id: 'phone-01',
          name: 'Mobile Device',
          type: 'phone',
          ipAddress: '192.168.1.20',
          macAddress: 'AA:BB:CC:DD:EE:03',
          signalStrength: -45,
          connectionType: 'wifi',
          isOnline: true,
          lastSeen: new Date(),
          position: { x: 600, y: 100 }
        }
      ];
      
      // Add connected devices to the network
      devices.forEach((device, index) => {
        const angle = (index * 2 * Math.PI) / Math.max(devices.length, 1);
        const radius = 150;
        const centerX = 400;
        const centerY = 350;
        
        nodes.push({
          id: device.id,
          name: device.name,
          type: 'device',
          ipAddress: device.ipAddress,
          macAddress: device.macAddress,
          signalStrength: device.health.wifiSignal,
          connectionType: device.connectionType,
          isOnline: device.status === 'connected',
          lastSeen: device.lastSeen,
          position: {
            x: centerX + Math.cos(angle) * radius,
            y: centerY + Math.sin(angle) * radius
          }
        });
      });
      
      setNetworkNodes(nodes);
      
      // Create connections
      const newConnections: NetworkConnection[] = [
        // Router connections
        {
          from: 'router-main',
          to: 'computer-host',
          type: 'wifi',
          strength: 85,
          latency: 5
        },
        {
          from: 'router-main',
          to: 'phone-01',
          type: 'wifi',
          strength: 70,
          latency: 8
        }
      ];
      
      // Connect devices to router
      devices.forEach(device => {
        if (device.connectionType === 'wifi') {
          newConnections.push({
            from: 'router-main',
            to: device.id,
            type: 'wifi',
            strength: device.health.wifiSignal ? Math.abs(device.health.wifiSignal) : 50,
            latency: Math.random() * 20 + 5
          });
        } else if (device.connectionType === 'serial') {
          newConnections.push({
            from: 'computer-host',
            to: device.id,
            type: 'serial',
            strength: 100,
            latency: 1
          });
        } else if (device.connectionType === 'bluetooth') {
          newConnections.push({
            from: 'computer-host',
            to: device.id,
            type: 'bluetooth',
            strength: 80,
            latency: 15
          });
        }
      });
      
      setConnections(newConnections);
    };
    
    initializeNetwork();
  }, [devices]);

  const scanNetwork = async () => {
    setIsScanning(true);
    
    // Simulate network scanning
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Add some discovered devices
    const discoveredDevices: NetworkNode[] = [
      {
        id: 'unknown-device-1',
        name: 'Unknown Device',
        type: 'device',
        ipAddress: '192.168.1.150',
        macAddress: 'XX:XX:XX:XX:XX:XX',
        connectionType: 'wifi',
        isOnline: true,
        lastSeen: new Date(),
        position: { x: 300, y: 50 }
      }
    ];
    
    setNetworkNodes(prev => [...prev, ...discoveredDevices]);
    setIsScanning(false);
  };

  const getNodeIcon = (node: NetworkNode) => {
    switch (node.type) {
      case 'router': return <Router className="h-6 w-6" />;
      case 'computer': return <Monitor className="h-6 w-6" />;
      case 'phone': return <Smartphone className="h-6 w-6" />;
      case 'device': return <Network className="h-6 w-6" />;
      default: return <Network className="h-6 w-6" />;
    }
  };

  const getConnectionIcon = (type: string) => {
    switch (type) {
      case 'wifi': return <Wifi className="h-3 w-3" />;
      case 'bluetooth': return <Bluetooth className="h-3 w-3" />;
      case 'serial': return <Cable className="h-3 w-3" />;
      case 'ethernet': return <Globe className="h-3 w-3" />;
      default: return <Network className="h-3 w-3" />;
    }
  };

  const getSignalColor = (strength: number) => {
    if (strength > 80) return 'text-green-500';
    if (strength > 60) return 'text-yellow-500';
    if (strength > 40) return 'text-orange-500';
    return 'text-red-500';
  };

  const selectedNodeData = networkNodes.find(n => n.id === selectedNode);

  return (
    <div className="space-y-4 h-full flex">
      {/* Network Visualization */}
      <div className="flex-1">
        <Card className="h-full">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm flex items-center gap-2">
                <Network className="h-4 w-4" />
                Network Topology
              </CardTitle>
              <Button onClick={scanNetwork} disabled={isScanning} size="sm">
                <RefreshCw className={`h-4 w-4 mr-1 ${isScanning ? 'animate-spin' : ''}`} />
                {isScanning ? 'Scanning...' : 'Scan Network'}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="h-full relative overflow-hidden">
            <svg 
              className="w-full h-full" 
              viewBox="0 0 800 600"
              style={{ background: 'var(--background)' }}
            >
              {/* Connections */}
              {connections.map((conn, index) => {
                const fromNode = networkNodes.find(n => n.id === conn.from);
                const toNode = networkNodes.find(n => n.id === conn.to);
                
                if (!fromNode || !toNode) return null;
                
                const strokeWidth = Math.max(1, conn.strength / 25);
                const strokeColor = conn.strength > 70 ? '#22c55e' : 
                                  conn.strength > 40 ? '#f59e0b' : '#ef4444';
                
                return (
                  <g key={`conn-${index}`}>
                    <line
                      x1={fromNode.position.x}
                      y1={fromNode.position.y}
                      x2={toNode.position.x}
                      y2={toNode.position.y}
                      stroke={strokeColor}
                      strokeWidth={strokeWidth}
                      strokeDasharray={conn.type === 'wifi' ? '5,5' : 'none'}
                      opacity={0.7}
                    />
                    {/* Connection label */}
                    <text
                      x={(fromNode.position.x + toNode.position.x) / 2}
                      y={(fromNode.position.y + toNode.position.y) / 2 - 5}
                      className="text-xs fill-current text-muted-foreground"
                      textAnchor="middle"
                    >
                      {conn.latency}ms
                    </text>
                  </g>
                );
              })}
              
              {/* Nodes */}
              {networkNodes.map((node) => (
                <g 
                  key={node.id}
                  onClick={() => setSelectedNode(node.id)}
                  className="cursor-pointer"
                >
                  {/* Node circle */}
                  <circle
                    cx={node.position.x}
                    cy={node.position.y}
                    r={node.id === selectedDevice.id ? 35 : 30}
                    fill={node.isOnline ? 
                      (node.id === selectedDevice.id ? 'var(--primary)' : 'var(--secondary)') : 
                      'var(--muted)'
                    }
                    stroke={node.id === selectedNode ? 'var(--primary)' : 'var(--border)'}
                    strokeWidth={node.id === selectedNode ? 3 : 1}
                    opacity={node.isOnline ? 1 : 0.5}
                  />
                  
                  {/* Node icon */}
                  <foreignObject
                    x={node.position.x - 12}
                    y={node.position.y - 12}
                    width={24}
                    height={24}
                  >
                    <div className="flex items-center justify-center w-full h-full text-white">
                      {getNodeIcon(node)}
                    </div>
                  </foreignObject>
                  
                  {/* Node label */}
                  <text
                    x={node.position.x}
                    y={node.position.y + 50}
                    className="text-xs fill-current text-foreground"
                    textAnchor="middle"
                  >
                    {node.name}
                  </text>
                  
                  {/* Signal strength indicator */}
                  {node.signalStrength && (
                    <foreignObject
                      x={node.position.x + 20}
                      y={node.position.y - 20}
                      width={20}
                      height={20}
                    >
                      <div className={`${getSignalColor(Math.abs(node.signalStrength))}`}>
                        <Signal className="h-4 w-4" />
                      </div>
                    </foreignObject>
                  )}
                </g>
              ))}
            </svg>
          </CardContent>
        </Card>
      </div>

      {/* Node Details */}
      <div className="w-80">
        <Card className="h-full">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">
              {selectedNodeData ? selectedNodeData.name : 'Network Overview'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {selectedNodeData ? (
              <>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Type:</span>
                    <Badge variant="outline" className="flex items-center gap-1">
                      {getNodeIcon(selectedNodeData)}
                      {selectedNodeData.type}
                    </Badge>
                  </div>
                  
                  {selectedNodeData.ipAddress && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">IP Address:</span>
                      <span className="text-sm font-mono">{selectedNodeData.ipAddress}</span>
                    </div>
                  )}
                  
                  {selectedNodeData.macAddress && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">MAC Address:</span>
                      <span className="text-sm font-mono">{selectedNodeData.macAddress}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Connection:</span>
                    <Badge variant="outline" className="flex items-center gap-1">
                      {getConnectionIcon(selectedNodeData.connectionType)}
                      {selectedNodeData.connectionType}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Status:</span>
                    <Badge variant={selectedNodeData.isOnline ? "default" : "destructive"}>
                      {selectedNodeData.isOnline ? 'Online' : 'Offline'}
                    </Badge>
                  </div>
                  
                  {selectedNodeData.signalStrength && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Signal:</span>
                      <span className={`text-sm font-medium ${getSignalColor(Math.abs(selectedNodeData.signalStrength))}`}>
                        {selectedNodeData.signalStrength}dBm
                      </span>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Last Seen:</span>
                    <span className="text-sm">{selectedNodeData.lastSeen.toLocaleTimeString()}</span>
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <div className="text-sm">
                  <h4 className="font-medium mb-2">Network Summary</h4>
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Devices:</span>
                      <span>{networkNodes.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Online:</span>
                      <span>{networkNodes.filter(n => n.isOnline).length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">WiFi Devices:</span>
                      <span>{networkNodes.filter(n => n.connectionType === 'wifi').length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Serial Devices:</span>
                      <span>{networkNodes.filter(n => n.connectionType === 'serial').length}</span>
                    </div>
                  </div>
                </div>
                
                <div className="text-sm">
                  <p className="text-muted-foreground">
                    Click on any node in the network diagram to view detailed information.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};