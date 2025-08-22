import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  Send, 
  Trash2, 
  Download, 
  Wifi, 
  Bluetooth, 
  Cable, 
  Router,
  MessageSquare,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { ConnectedDevice } from './UnifiedControlPanel';

interface CommunicationMessage {
  id: string;
  timestamp: Date;
  type: 'sent' | 'received';
  protocol: 'serial' | 'wifi' | 'bluetooth' | 'mqtt';
  content: string;
  status: 'pending' | 'sent' | 'delivered' | 'error';
  size: number;
}

interface CommunicationHubProps {
  device: ConnectedDevice;
}

export const CommunicationHub: React.FC<CommunicationHubProps> = ({ device }) => {
  const [messages, setMessages] = useState<CommunicationMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [activeProtocol, setActiveProtocol] = useState<'serial' | 'wifi' | 'bluetooth' | 'mqtt'>('serial');
  const [isAutoScroll, setIsAutoScroll] = useState(true);

  // Mock incoming messages
  useEffect(() => {
    const interval = setInterval(() => {
      const mockResponses = [
        'SENSOR_DATA:temp=23.5,hum=65.2',
        'GPIO_STATUS:2=HIGH,4=LOW,5=PWM:128',
        'SYSTEM_INFO:heap=180000,uptime=86400,temp=42',
        'WIFI_STATUS:connected=true,rssi=-45,ip=192.168.1.100',
        'ERROR:sensor_timeout',
        'OK:command_executed'
      ];
      
      if (Math.random() > 0.7) { // 30% chance of receiving a message
        const randomResponse = mockResponses[Math.floor(Math.random() * mockResponses.length)];
        const newMessage: CommunicationMessage = {
          id: `msg-${Date.now()}-${Math.random()}`,
          timestamp: new Date(),
          type: 'received',
          protocol: activeProtocol,
          content: randomResponse,
          status: 'delivered',
          size: randomResponse.length
        };
        
        setMessages(prev => [...prev.slice(-49), newMessage]); // Keep last 50 messages
      }
    }, 3000);
    
    return () => clearInterval(interval);
  }, [activeProtocol]);

  const sendMessage = () => {
    if (!inputMessage.trim()) return;
    
    const newMessage: CommunicationMessage = {
      id: `msg-${Date.now()}-${Math.random()}`,
      timestamp: new Date(),
      type: 'sent',
      protocol: activeProtocol,
      content: inputMessage,
      status: 'pending',
      size: inputMessage.length
    };
    
    setMessages(prev => [...prev, newMessage]);
    setInputMessage('');
    
    // Simulate message delivery
    setTimeout(() => {
      setMessages(prev => prev.map(msg => 
        msg.id === newMessage.id 
          ? { ...msg, status: 'delivered' as const }
          : msg
      ));
    }, 1000);
  };

  const clearMessages = () => {
    setMessages([]);
  };

  const exportMessages = () => {
    const data = {
      device: device.name,
      protocol: activeProtocol,
      timestamp: new Date().toISOString(),
      messages: messages.map(msg => ({
        timestamp: msg.timestamp.toISOString(),
        type: msg.type,
        content: msg.content,
        status: msg.status
      }))
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${device.name}_${activeProtocol}_log_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const getProtocolIcon = (protocol: string) => {
    switch (protocol) {
      case 'serial': return <Cable className="h-4 w-4" />;
      case 'wifi': return <Wifi className="h-4 w-4" />;
      case 'bluetooth': return <Bluetooth className="h-4 w-4" />;
      case 'mqtt': return <Router className="h-4 w-4" />;
      default: return <MessageSquare className="h-4 w-4" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'delivered': return <CheckCircle className="h-3 w-3 text-green-500" />;
      case 'sent': return <Clock className="h-3 w-3 text-blue-500" />;
      case 'pending': return <AlertCircle className="h-3 w-3 text-yellow-500" />;
      case 'error': return <XCircle className="h-3 w-3 text-red-500" />;
      default: return <Clock className="h-3 w-3 text-gray-500" />;
    }
  };

  const getProtocolStatus = (protocol: string) => {
    switch (protocol) {
      case 'serial': return device.connectionType === 'serial' ? 'connected' : 'disconnected';
      case 'wifi': return device.connectionType === 'wifi' ? 'connected' : 'disconnected';
      case 'bluetooth': return device.connectionType === 'bluetooth' ? 'connected' : 'disconnected';
      case 'mqtt': return device.capabilities.includes('WiFi') ? 'available' : 'unavailable';
      default: return 'unknown';
    }
  };

  const quickCommands = {
    serial: [
      'GET_STATUS',
      'READ_SENSORS',
      'GET_GPIO',
      'RESET',
      'GET_INFO'
    ],
    wifi: [
      'GET /status HTTP/1.1',
      'POST /gpio HTTP/1.1',
      'GET /sensors HTTP/1.1',
      'PUT /config HTTP/1.1'
    ],
    bluetooth: [
      'ATZ',
      'AT+NAME?',
      'AT+BAUD?',
      'AT+VERSION?'
    ],
    mqtt: [
      'sensors/temperature',
      'actuators/led/set',
      'system/status',
      'config/wifi'
    ]
  };

  return (
    <div className="space-y-4 h-full flex flex-col">
      {/* Protocol Selection */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm">Communication Protocols</CardTitle>
            <div className="flex gap-2">
              <Button onClick={clearMessages} size="sm" variant="outline">
                <Trash2 className="h-4 w-4 mr-1" />
                Clear
              </Button>
              <Button onClick={exportMessages} size="sm" variant="outline">
                <Download className="h-4 w-4 mr-1" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 flex-wrap">
            {(['serial', 'wifi', 'bluetooth', 'mqtt'] as const).map((protocol) => {
              const status = getProtocolStatus(protocol);
              return (
                <Badge
                  key={protocol}
                  variant={activeProtocol === protocol ? "default" : "outline"}
                  className={`cursor-pointer flex items-center gap-1 ${
                    status === 'connected' ? 'text-green-600' : 
                    status === 'available' ? 'text-blue-600' : 'text-gray-400'
                  }`}
                  onClick={() => setActiveProtocol(protocol)}
                >
                  {getProtocolIcon(protocol)}
                  {protocol.toUpperCase()}
                  <span className="text-xs">({status})</span>
                </Badge>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="flex-1 flex gap-4">
        {/* Message Log */}
        <Card className="flex-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              {getProtocolIcon(activeProtocol)}
              {activeProtocol.toUpperCase()} Communication Log
              <Badge variant="outline" className="text-xs">
                {messages.filter(m => m.protocol === activeProtocol).length} messages
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="h-full flex flex-col">
            <ScrollArea className="flex-1 pr-4">
              <div className="space-y-2">
                {messages
                  .filter(msg => msg.protocol === activeProtocol)
                  .map((message, index) => (
                    <div key={message.id}>
                      <div className={`flex gap-3 ${message.type === 'sent' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] rounded-lg p-3 ${
                          message.type === 'sent' 
                            ? 'bg-primary text-primary-foreground' 
                            : 'bg-muted'
                        }`}>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-medium">
                              {message.type === 'sent' ? 'TX' : 'RX'}
                            </span>
                            <span className="text-xs opacity-70">
                              {message.timestamp.toLocaleTimeString()}
                            </span>
                            <span className="text-xs opacity-70">
                              {message.size}B
                            </span>
                            {getStatusIcon(message.status)}
                          </div>
                          <div className="text-sm font-mono break-all">
                            {message.content}
                          </div>
                        </div>
                      </div>
                      {index < messages.filter(m => m.protocol === activeProtocol).length - 1 && (
                        <Separator className="my-2" />
                      )}
                    </div>
                  ))}
              </div>
            </ScrollArea>
            
            {/* Message Input */}
            <div className="flex gap-2 mt-4">
              <Input
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder={`Send ${activeProtocol} command...`}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                className="font-mono text-sm"
              />
              <Button onClick={sendMessage} size="sm">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Quick Commands */}
        <Card className="w-80">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Quick Commands</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {quickCommands[activeProtocol].map((command, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  className="w-full justify-start font-mono text-xs"
                  onClick={() => setInputMessage(command)}
                >
                  {command}
                </Button>
              ))}
            </div>
            
            <Separator className="my-4" />
            
            {/* Protocol Statistics */}
            <div className="space-y-2">
              <div className="text-sm font-medium">Statistics</div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-muted-foreground">Sent:</span>
                  <span className="ml-1 font-mono">
                    {messages.filter(m => m.protocol === activeProtocol && m.type === 'sent').length}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Received:</span>
                  <span className="ml-1 font-mono">
                    {messages.filter(m => m.protocol === activeProtocol && m.type === 'received').length}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Total Bytes:</span>
                  <span className="ml-1 font-mono">
                    {messages
                      .filter(m => m.protocol === activeProtocol)
                      .reduce((sum, m) => sum + m.size, 0)
                    }
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Errors:</span>
                  <span className="ml-1 font-mono">
                    {messages.filter(m => m.protocol === activeProtocol && m.status === 'error').length}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};