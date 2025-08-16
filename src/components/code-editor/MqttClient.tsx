
import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Wifi, WifiOff, Send, Trash2, Download, Settings } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface MqttMessage {
  topic: string;
  payload: string;
  qos: number;
  retain: boolean;
  timestamp: Date;
  type: 'sent' | 'received';
}

export const MqttClient: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [brokerUrl, setBrokerUrl] = useState("ws://localhost:9001");
  const [clientId, setClientId] = useState(`esp32_client_${Math.random().toString(16).substr(2, 8)}`);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  
  // Publishing
  const [publishTopic, setPublishTopic] = useState("esp32/sensors/temperature");
  const [publishPayload, setPublishPayload] = useState('{"value": 23.5, "unit": "°C"}');
  const [publishQos, setPublishQos] = useState<0 | 1 | 2>(0);
  const [publishRetain, setPublishRetain] = useState(false);
  
  // Subscription
  const [subscribeTopic, setSubscribeTopic] = useState("esp32/+/+");
  const [subscribeQos, setSubscribeQos] = useState<0 | 1 | 2>(0);
  const [subscriptions, setSubscriptions] = useState<Array<{topic: string, qos: number}>>([]);
  
  // Messages
  const [messages, setMessages] = useState<MqttMessage[]>([
    {
      topic: "esp32/sensors/temperature",
      payload: '{"value": 23.5, "unit": "°C"}',
      qos: 0,
      retain: false,
      timestamp: new Date(),
      type: 'received'
    },
    {
      topic: "esp32/sensors/humidity", 
      payload: '{"value": 65.2, "unit": "%"}',
      qos: 0,
      retain: false,
      timestamp: new Date(),
      type: 'received'
    }
  ]);

  const handleConnect = () => {
    if (isConnected) {
      setIsConnected(false);
      setSubscriptions([]);
      toast({
        title: "MQTT Disconnected",
        description: "Connection to MQTT broker closed."
      });
    } else {
      // Validate broker URL
      if (!brokerUrl.trim()) {
        toast({
          title: "Invalid Broker URL",
          description: "Please enter a valid MQTT broker URL.",
          variant: "destructive"
        });
        return;
      }
      
      setIsConnected(true);
      toast({
        title: "MQTT Connected",
        description: `Connected to ${brokerUrl} as ${clientId}`
      });
    }
  };

  const handlePublish = () => {
    if (!isConnected) {
      toast({
        title: "Not Connected",
        description: "Please connect to MQTT broker first.",
        variant: "destructive"
      });
      return;
    }

    const newMessage: MqttMessage = {
      topic: publishTopic,
      payload: publishPayload,
      qos: publishQos,
      retain: publishRetain,
      timestamp: new Date(),
      type: 'sent'
    };

    setMessages(prev => [newMessage, ...prev]);
    toast({
      title: "Message Published",
      description: `Published to ${publishTopic}`
    });
  };

  const handleSubscribe = () => {
    if (!isConnected) {
      toast({
        title: "Not Connected", 
        description: "Please connect to MQTT broker first.",
        variant: "destructive"
      });
      return;
    }

    if (subscriptions.find(sub => sub.topic === subscribeTopic)) {
      toast({
        title: "Already Subscribed",
        description: `Already subscribed to ${subscribeTopic}`,
        variant: "destructive"
      });
      return;
    }

    setSubscriptions(prev => [...prev, { topic: subscribeTopic, qos: subscribeQos }]);
    toast({
      title: "Subscribed",
      description: `Subscribed to ${subscribeTopic}`
    });
  };

  const handleUnsubscribe = (topic: string) => {
    setSubscriptions(prev => prev.filter(sub => sub.topic !== topic));
    toast({
      title: "Unsubscribed",
      description: `Unsubscribed from ${topic}`
    });
  };

  const handleClearMessages = () => {
    setMessages([]);
  };

  const handleExportMessages = () => {
    const data = messages.map(msg => ({
      ...msg,
      timestamp: msg.timestamp.toISOString()
    }));
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mqtt_messages.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full flex flex-col space-y-4">
      {/* Connection Panel */}
      <Card className="border-gruvbox-bg2">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm gruvbox-heading">MQTT Broker</CardTitle>
            <Badge variant={isConnected ? "default" : "secondary"} className="text-xs">
              {isConnected ? <Wifi className="h-3 w-3 mr-1" /> : <WifiOff className="h-3 w-3 mr-1" />}
              {isConnected ? "Connected" : "Disconnected"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Input 
              placeholder="Broker URL" 
              value={brokerUrl}
              onChange={(e) => setBrokerUrl(e.target.value)}
              disabled={isConnected}
              className="text-xs"
            />
            <Input 
              placeholder="Client ID" 
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              disabled={isConnected}
              className="text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input 
              placeholder="Username (optional)" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={isConnected}
              className="text-xs"
            />
            <Input 
              type="password"
              placeholder="Password (optional)" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isConnected}
              className="text-xs"
            />
          </div>
          <Button 
            onClick={handleConnect}
            className={`w-full ${isConnected ? 'bg-red-error hover:bg-red-error/80' : 'bg-gruvbox-blue hover:bg-gruvbox-blue/80'}`}
            size="sm"
          >
            {isConnected ? "Disconnect" : "Connect"}
          </Button>
        </CardContent>
      </Card>

      {/* Main MQTT Interface */}
      <Card className="flex-1 border-gruvbox-bg2 overflow-hidden">
        <Tabs defaultValue="publish" className="h-full flex flex-col">
          <CardHeader className="pb-2">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="publish">Publish</TabsTrigger>
              <TabsTrigger value="subscribe">Subscribe</TabsTrigger>
              <TabsTrigger value="messages">Messages</TabsTrigger>
            </TabsList>
          </CardHeader>

          <CardContent className="flex-1 overflow-hidden">
            <TabsContent value="publish" className="space-y-3 mt-0">
              <Input 
                placeholder="Topic (e.g., esp32/sensors/temperature)"
                value={publishTopic}
                onChange={(e) => setPublishTopic(e.target.value)}
                className="text-xs"
              />
              <textarea 
                placeholder="Payload (JSON recommended)"
                value={publishPayload}
                onChange={(e) => setPublishPayload(e.target.value)}
                className="w-full h-20 px-3 py-2 text-xs border border-gruvbox-bg2 rounded-md bg-gruvbox-bg0 text-gruvbox-fg1 resize-none"
              />
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Label htmlFor="qos" className="text-xs">QoS:</Label>
                  <Select value={publishQos.toString()} onValueChange={(v) => setPublishQos(Number(v) as 0 | 1 | 2)}>
                    <SelectTrigger className="w-16 h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">0</SelectItem>
                      <SelectItem value="1">1</SelectItem>
                      <SelectItem value="2">2</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  <Switch 
                    id="retain" 
                    checked={publishRetain}
                    onCheckedChange={setPublishRetain}
                  />
                  <Label htmlFor="retain" className="text-xs">Retain</Label>
                </div>
              </div>
              <Button onClick={handlePublish} disabled={!isConnected} className="w-full" size="sm">
                <Send className="h-4 w-4 mr-2" />
                Publish Message
              </Button>
            </TabsContent>

            <TabsContent value="subscribe" className="space-y-3 mt-0">
              <div className="flex gap-2">
                <Input 
                  placeholder="Topic pattern (e.g., esp32/+/+)"
                  value={subscribeTopic}
                  onChange={(e) => setSubscribeTopic(e.target.value)}
                  className="flex-1 text-xs"
                />
                <Select value={subscribeQos.toString()} onValueChange={(v) => setSubscribeQos(Number(v) as 0 | 1 | 2)}>
                  <SelectTrigger className="w-16">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">0</SelectItem>
                    <SelectItem value="1">1</SelectItem>
                    <SelectItem value="2">2</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleSubscribe} disabled={!isConnected} className="w-full" size="sm">
                Subscribe
              </Button>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-medium">Active Subscriptions</Label>
                  <Badge variant="outline" className="text-xs">{subscriptions.length}</Badge>
                </div>
                <ScrollArea className="h-32 border border-gruvbox-bg2 rounded-md p-2">
                  {subscriptions.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-4">No active subscriptions</p>
                  ) : (
                    <div className="space-y-1">
                      {subscriptions.map((sub, index) => (
                        <div key={index} className="flex items-center justify-between bg-gruvbox-bg1 rounded px-2 py-1">
                          <span className="text-xs font-mono">{sub.topic}</span>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">QoS {sub.qos}</Badge>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              onClick={() => handleUnsubscribe(sub.topic)}
                              className="h-6 w-6 p-0"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </div>
            </TabsContent>

            <TabsContent value="messages" className="mt-0 h-full flex flex-col">
              <div className="flex items-center justify-between mb-3">
                <Label className="text-xs font-medium">Message History</Label>
                <div className="flex gap-1">
                  <Button size="sm" variant="outline" onClick={handleExportMessages} className="h-7 px-2">
                    <Download className="h-3 w-3" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={handleClearMessages} className="h-7 px-2">
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              <ScrollArea className="flex-1 border border-gruvbox-bg2 rounded-md">
                {messages.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-8">No messages yet</p>
                ) : (
                  <div className="p-2 space-y-2">
                    {messages.map((msg, index) => (
                      <div key={index} className="bg-gruvbox-bg1 rounded p-2 text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-gruvbox-blue">{msg.topic}</span>
                          <div className="flex items-center gap-2">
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
                        </div>
                        <div className="bg-gruvbox-bg0 rounded p-2 font-mono text-gruvbox-fg1 break-all">
                          {msg.payload}
                        </div>
                        <div className="flex gap-2 text-muted-foreground">
                          <span>QoS: {msg.qos}</span>
                          {msg.retain && <span>Retained</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </TabsContent>
          </CardContent>
        </Tabs>
      </Card>
    </div>
  );
};
