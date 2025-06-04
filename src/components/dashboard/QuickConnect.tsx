
import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const QuickConnect: React.FC = () => {
  const [gitUrl, setGitUrl] = useState("");
  const [serverAddress, setServerAddress] = useState("");

  return (
    <Card className="gruvbox-card">
      <CardHeader className="border-b border-gruvbox-bg2">
        <CardTitle className="gruvbox-heading flex items-center text-xl">
          <span className="nerd-icon mr-3"></span>
          Quick Connect to Code
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6 space-y-4">
        <div className="space-y-3">
          <div>
            <label className="gruvbox-text text-sm mb-2 block">
              <span className="nerd-icon mr-2"></span>
              Git Repository URL
            </label>
            <Input 
              value={gitUrl}
              onChange={(e) => setGitUrl(e.target.value)}
              placeholder="https://github.com/user/repo.git"
              className="bg-gruvbox-bg0 border-gruvbox-bg2 text-gruvbox-fg1 focus:border-gruvbox-blue font-gruvbox"
            />
          </div>
          
          <div>
            <label className="gruvbox-text text-sm mb-2 block">
              <span className="nerd-icon mr-2"></span>
              Server Address
            </label>
            <Input 
              value={serverAddress}
              onChange={(e) => setServerAddress(e.target.value)}
              placeholder="192.168.1.100:8080"
              className="bg-gruvbox-bg0 border-gruvbox-bg2 text-gruvbox-fg1 focus:border-gruvbox-blue font-gruvbox"
            />
          </div>
        </div>
        
        <div className="flex gap-3 pt-2">
          <Button className="bg-gruvbox-blue hover:bg-gruvbox-blue/80 text-gruvbox-fg0 font-gruvbox flex-1">
            <span className="nerd-icon mr-2"></span>
            Connect Git
          </Button>
          <Button className="bg-gruvbox-aqua hover:bg-gruvbox-aqua/80 text-gruvbox-bg0 font-gruvbox flex-1">
            <span className="nerd-icon mr-2"></span>
            Connect Server
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
