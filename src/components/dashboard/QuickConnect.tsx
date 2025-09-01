
import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const QuickConnect: React.FC = () => {
  const [gitUrl, setGitUrl] = useState("");
  const [serverAddress, setServerAddress] = useState("");

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center text-xl">
          Quick Connect to Code
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        <div className="space-y-3">
          <div>
            <label className="text-sm mb-2 block">
              Git Repository URL
            </label>
            <Input 
              value={gitUrl}
              onChange={(e) => setGitUrl(e.target.value)}
              placeholder="https://github.com/user/repo.git"
            />
          </div>
          
          <div>
            <label className="text-sm mb-2 block">
              Server Address
            </label>
            <Input 
              value={serverAddress}
              onChange={(e) => setServerAddress(e.target.value)}
              placeholder="192.168.1.100:8080"
            />
          </div>
        </div>
        
        <div className="flex gap-3 pt-2">
          <Button variant="default" className="flex-1">
            Connect Git
          </Button>
          <Button variant="secondary" className="flex-1">
            Connect Server
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
