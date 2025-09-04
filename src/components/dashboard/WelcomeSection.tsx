
import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, Code2 } from "lucide-react";

export const WelcomeSection: React.FC = () => {
  return (
    <Card className="mb-8 bg-gradient-to-br from-card to-muted/30 border-2">
      <CardHeader className="text-center py-12">
        <div className="flex justify-center mb-4">
          <div className="p-3 bg-primary/10 rounded-full">
            <Code2 className="h-8 w-8 text-primary animate-pulse-gentle" />
          </div>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-foreground to-muted-foreground bg-clip-text text-transparent">
          Welcome to ESP32 IoT Platform
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Build, debug, and deploy ESP32 projects with professional-grade tools. 
          Start coding or connect your devices to begin your IoT journey.
        </p>
      </CardHeader>
      <CardContent className="flex flex-col sm:flex-row justify-center gap-4 pb-8 px-8">
        <Button 
          size="lg" 
          className="flex items-center gap-2 shadow-lg hover:shadow-xl transition-all duration-300"
          aria-label="Start a new ESP32 project"
        >
          <Sparkles className="h-4 w-4" />
          Start New Project
        </Button>
        <Button 
          variant="outline" 
          size="lg"
          className="shadow-md hover:shadow-lg transition-all duration-300"
          aria-label="Browse existing projects"
        >
          <Code2 className="h-4 w-4 mr-2" />
          Browse Projects
        </Button>
      </CardContent>
    </Card>
  );
};
