
import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import { Wifi, WifiOff, Send, Trash2, Download } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface WebSocketMessage {
  data: string;
  timestamp: Date;
  type: 'sent' | 'received';
}

export const WebSocketClient: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [url, setUrl] = useState("ws://192.168.1.100:81");
  const [message, setMessage] = useState('{"command": "get_sensors"}');
  const [messages, setMessages] = useState<WebSocketMessage[]>([
    {
      data: '{"temperature": 23.5, "humidity": 65.2, "pressure": 1013.25}',
      timestamp: new Date(),
      type: 'received'
    }
  ]);
  const wsRef = useRef<WebSocket | null>(null);

  const handleConnect = () => {
    if (isConnected && wsRef.current) {
      wsRef.current.close();
      setIsConnected(false);
      toast({
        title: "WebSocket Disconnected",
        description: "Connection closed."
      });
    } else {
      // Validate WebSocket URL
      if (!url.trim()) {
        toast({
          title: "Invalid URL",
          description: "Please enter a valid WebSocket URL.",
          variant: "destructive"
        });
        return;
      }
      
      try {
        // Mock connection for demo
        setIsConnected(true);
        toast({
          title: "WebSocket Connected",
          description: `Connected to ${url}`
        });
        
        // Simulate periodic data
        const interval = setInterval(() => {
          if (isConnected) {
            const mockData = {
              temperature: (20 + Math.random() * 10).toFixed(1),
              humidity: (40 + Math.random() * 40).toFixed(1),
              timestamp: new Date().toISOString()
            };
            
            setMessages(prev => [{
              data: JSON.stringify(mockData, null, 2),
              timestamp: new Date(),
              type: 'received'
            }, ...prev.slice(0, 49)]);
          }
        }, 3000);

        return () => clearInterval(interval);
      } catch (error) {
        toast({
          title: "Connection Failed",
          description: "Could not connect to WebSocket server.",
          variant: "destructive"
        });
      }
    }
  };

  const handleSend = () => {
    if (!isConnected) {
      toast({
        title: "Not Connected",
        description: "Please connect to WebSocket server first.",
        variant: "destructive"
      });
      return;
    }

    const newMessage: WebSocketMessage = {
      data: message,
      timestamp: new Date(),
      type: 'sent'
    };

    setMessages(prev => [newMessage, ...prev]);
    toast({
      title: "Message Sent",
      description: "WebSocket message sent successfully."
    });
  };

  const handleClear = () => {
    setMessages([]);
  };

  const handleExport = () => {
    const data = messages.map(msg => ({
      ...msg,
      timestamp: msg.timestamp.toISOString()
    }));
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'websocket_messages.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full flex flex-col space-y-4">
      {/* Connection Panel */}
      <Card className="border-gruvbox-bg2">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm gruvbox-heading">WebSocket Client</CardTitle>
            <Badge variant={isConnected ? "default" : "secondary"} className="text-xs">
              {isConnected ? <Wifi className="h-3 w-3 mr-1" /> : <WifiOff className="h-3 w-3 mr-1" />}
              {isConnected ? "Connected" : "Disconnected"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input 
            placeholder="WebSocket URL (e.g., ws://192.168.1.100:81)" 
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            disabled={isConnected}
            className="text-xs"
          />
          <Button 
            onClick={handleConnect}
            className={`w-full ${isConnected ? 'bg-red-error hover:bg-red-error/80' : 'bg-gruvbox-blue hover:bg-gruvbox-blue/80'}`}
            size="sm"
          >
            {isConnected ? "Disconnect" : "Connect"}
          </Button>
        </CardContent>
      </Card>

      {/* Message Interface */}
      <Card className="flex-1 border-gruvbox-bg2 overflow-hidden">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm gruvbox-heading">Messages</CardTitle>
            <div className="flex gap-1">
              <Button size="sm" variant="outline" onClick={handleExport} className="h-7 px-2">
                <Download className="h-3 w-3" />
              </Button>
              <Button size="sm" variant="outline" onClick={handleClear} className="h-7 px-2">
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden flex flex-col space-y-3">
          {/* Send Message */}
          <div className="space-y-2">
            <Label className="text-xs">Send Message</Label>
            <textarea 
              placeholder="Message payload (JSON recommended)"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full h-20 px-3 py-2 text-xs border border-gruvbox-bg2 rounded-md bg-gruvbox-bg0 text-gruvbox-fg1 resize-none"
            />
            <Button onClick={handleSend} disabled={!isConnected} className="w-full" size="sm">
              <Send className="h-4 w-4 mr-2" />
              Send Message
            </Button>
          </div>

          {/* Message History */}
          <div className="flex-1 overflow-hidden">
            <Label className="text-xs font-medium mb-2 block">Message History</Label>
            <ScrollArea className="h-full border border-gruvbox-bg2 rounded-md">
              {messages.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-8">No messages yet</p>
              ) : (
                <div className="p-2 space-y-2">
                  {messages.map((msg, index) => (
                    <div key={index} className="bg-gruvbox-bg1 rounded p-2 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <Badge 
                          variant={msg.type === 'sent' ? 'default' : 'outline'} 
                          className="text-xs"
                        >
                          {msg.type}
                        </Badge>
                        <span className="text-muted-foreground">
                          {msg.timestamp.toLocaleTimeString()}
                        </span>
                      </div>
                      <div className="bg-gruvbox-bg0 rounded p-2 font-mono text-gruvbox-fg1 break-all">
                        {msg.data}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
