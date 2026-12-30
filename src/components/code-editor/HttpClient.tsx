
import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Send, Trash2, Download, Plus, X } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface HttpRequest {
  method: string;
  url: string;
  headers: Array<{key: string, value: string}>;
  body: string;
  timestamp: Date;
}

interface HttpResponse {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: string;
  responseTime: number;
  timestamp: Date;
}

export const HttpClient: React.FC = () => {
  const [method, setMethod] = useState("GET");
  const [url, setUrl] = useState("http://192.168.1.100/api/sensors");
  const [headers, setHeaders] = useState<Array<{key: string, value: string}>>([
    {key: "Content-Type", value: "application/json"}
  ]);
  const [body, setBody] = useState('{"command": "get_all"}');
  const [history, setHistory] = useState<Array<{request: HttpRequest, response: HttpResponse}>>([
    {
      request: {
        method: "GET",
        url: "http://192.168.1.100/api/sensors",
        headers: [{key: "Content-Type", value: "application/json"}],
        body: "",
        timestamp: new Date()
      },
      response: {
        status: 200,
        statusText: "OK",
        headers: {"Content-Type": "application/json"},
        body: '{"temperature": 23.5, "humidity": 65.2, "pressure": 1013.25}',
        responseTime: 142,
        timestamp: new Date()
      }
    }
  ]);

  const addHeader = () => {
    setHeaders([...headers, {key: "", value: ""}]);
  };

  const updateHeader = (index: number, field: 'key' | 'value', value: string) => {
    const newHeaders = [...headers];
    newHeaders[index][field] = value;
    setHeaders(newHeaders);
  };

  const removeHeader = (index: number) => {
    setHeaders(headers.filter((_, i) => i !== index));
  };

  const sendRequest = async () => {
    if (!url.trim()) {
      toast({
        title: "Invalid URL",
        description: "Please enter a valid URL.",
        variant: "destructive"
      });
      return;
    }

    // Basic URL validation
    try {
      new URL(url);
    } catch {
      toast({
        title: "Invalid URL",
        description: "Please enter a valid URL with protocol (http:// or https://).",
        variant: "destructive"
      });
      return;
    }

    const startTime = Date.now();
    
    try {
      // Mock HTTP request for demo
      const mockResponse: HttpResponse = {
        status: 200,
        statusText: "OK",
        headers: {
          "Content-Type": "application/json",
          "Server": "ESP32-AsyncWebServer",
          "Connection": "close"
        },
        body: method === "GET" 
          ? '{"temperature": 23.5, "humidity": 65.2, "light": 420, "timestamp": "2024-01-15T10:30:00Z"}'
          : '{"status": "success", "message": "Command executed"}',
        responseTime: Math.floor(Math.random() * 300) + 50,
        timestamp: new Date()
      };

      const request: HttpRequest = {
        method,
        url,
        headers: headers.filter(h => h.key && h.value),
        body: ["POST", "PUT", "PATCH"].includes(method) ? body : "",
        timestamp: new Date()
      };

      setHistory(prev => [{request, response: mockResponse}, ...prev.slice(0, 19)]);
      
      toast({
        title: "Request Sent",
        description: `${method} ${url} - ${mockResponse.status} ${mockResponse.statusText}`
      });

    } catch (error) {
      toast({
        title: "Request Failed",
        description: "Could not send HTTP request",
        variant: "destructive"
      });
    }
  };

  const clearHistory = () => {
    setHistory([]);
  };

  const exportHistory = () => {
    const data = history.map(item => ({
      ...item,
      request: {
        ...item.request,
        timestamp: item.request.timestamp.toISOString()
      },
      response: {
        ...item.response,
        timestamp: item.response.timestamp.toISOString()
      }
    }));
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'http_requests.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const getStatusColor = (status: number) => {
    if (status >= 200 && status < 300) return "bg-green-success text-white";
    if (status >= 300 && status < 400) return "bg-blue-deep text-white";
    if (status >= 400 && status < 500) return "bg-orange-warning text-white";
    return "bg-red-error text-white";
  };

  return (
    <div className="h-full flex flex-col space-y-4">
      {/* Request Builder */}
      <Card className="border-gruvbox-bg2">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm gruvbox-heading">HTTP Request Builder</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-2">
            <Select value={method} onValueChange={setMethod}>
              <SelectTrigger className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="GET">GET</SelectItem>
                <SelectItem value="POST">POST</SelectItem>
                <SelectItem value="PUT">PUT</SelectItem>
                <SelectItem value="DELETE">DELETE</SelectItem>
                <SelectItem value="PATCH">PATCH</SelectItem>
              </SelectContent>
            </Select>
            <Input 
              placeholder="URL (e.g., http://192.168.1.100/api/sensors)"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="flex-1 text-xs"
            />
          </div>
          
          {/* Headers */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs">Headers</Label>
              <Button size="sm" variant="outline" onClick={addHeader} className="h-6 px-2">
                <Plus className="h-3 w-3" />
              </Button>
            </div>
            <div className="space-y-1 max-h-24 overflow-y-auto">
              {headers.map((header, index) => (
                <div key={index} className="flex gap-2 items-center">
                  <Input 
                    placeholder="Key"
                    value={header.key}
                    onChange={(e) => updateHeader(index, 'key', e.target.value)}
                    className="flex-1 text-xs h-8"
                  />
                  <Input 
                    placeholder="Value"
                    value={header.value}
                    onChange={(e) => updateHeader(index, 'value', e.target.value)}
                    className="flex-1 text-xs h-8"
                  />
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={() => removeHeader(index)}
                    className="h-8 w-8 p-0"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Body (for POST/PUT/PATCH) */}
          {["POST", "PUT", "PATCH"].includes(method) && (
            <div className="space-y-2">
              <Label className="text-xs">Request Body</Label>
              <textarea 
                placeholder="Request body (JSON recommended)"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full h-20 px-3 py-2 text-xs border border-gruvbox-bg2 rounded-md bg-gruvbox-bg0 text-gruvbox-fg1 resize-none"
              />
            </div>
          )}
          
          <Button onClick={sendRequest} className="w-full" size="sm">
            <Send className="h-4 w-4 mr-2" />
            Send Request
          </Button>
        </CardContent>
      </Card>

      {/* Response History */}
      <Card className="flex-1 border-gruvbox-bg2 overflow-hidden">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm gruvbox-heading">Request History</CardTitle>
            <div className="flex gap-1">
              <Button size="sm" variant="outline" onClick={exportHistory} className="h-7 px-2">
                <Download className="h-3 w-3" />
              </Button>
              <Button size="sm" variant="outline" onClick={clearHistory} className="h-7 px-2">
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            {history.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-8">No requests sent yet</p>
            ) : (
              <div className="space-y-3">
                {history.map((item, index) => (
                  <div key={index} className="bg-gruvbox-bg1 rounded p-3 text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {item.request.method}
                        </Badge>
                        <Badge className={`text-xs ${getStatusColor(item.response.status)}`}>
                          {item.response.status}
                        </Badge>
                      </div>
                      <div className="text-muted-foreground">
                        {item.response.responseTime}ms • {item.request.timestamp.toLocaleTimeString()}
                      </div>
                    </div>
                    
                    <div className="font-mono text-gruvbox-blue break-all">
                      {item.request.url}
                    </div>
                    
                    <Tabs defaultValue="response" className="w-full">
                      <TabsList className="grid w-full grid-cols-2 h-8">
                        <TabsTrigger value="response" className="text-xs">Response</TabsTrigger>
                        <TabsTrigger value="request" className="text-xs">Request</TabsTrigger>
                      </TabsList>
                      
                      <TabsContent value="response" className="mt-2">
                        <div className="bg-gruvbox-bg0 rounded p-2 font-mono text-gruvbox-fg1 break-all max-h-32 overflow-y-auto">
                          {item.response.body}
                        </div>
                      </TabsContent>
                      
                      <TabsContent value="request" className="mt-2">
                        <div className="space-y-1">
                          {item.request.headers.length > 0 && (
                            <div className="text-muted-foreground">
                              Headers: {item.request.headers.map(h => `${h.key}: ${h.value}`).join(', ')}
                            </div>
                          )}
                          {item.request.body && (
                            <div className="bg-gruvbox-bg0 rounded p-2 font-mono text-gruvbox-fg1 break-all max-h-20 overflow-y-auto">
                              {item.request.body}
                            </div>
                          )}
                        </div>
                      </TabsContent>
                    </Tabs>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
};
