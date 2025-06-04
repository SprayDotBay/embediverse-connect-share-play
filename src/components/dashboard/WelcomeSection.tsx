
import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const WelcomeSection: React.FC = () => {
  return (
    <Card className="gruvbox-card mb-8">
      <CardHeader className="text-center py-8">
        <h1 className="text-4xl gruvbox-heading mb-3">
          <span className="nerd-icon mr-3"></span>
          Welcome back! Ready to code?
        </h1>
        <p className="text-lg gruvbox-text">
          Let's make something great tonight. Start a new project or resume where you left off.
        </p>
      </CardHeader>
      <CardContent className="flex justify-center gap-4 pb-8">
        <Button className="bg-gruvbox-green hover:bg-gruvbox-green/80 text-gruvbox-bg0 font-gruvbox">
          <span className="nerd-icon mr-2"></span>
          Start New Project
        </Button>
        <Button variant="outline" className="border-gruvbox-blue text-gruvbox-blue hover:bg-gruvbox-blue/10 font-gruvbox">
          <span className="nerd-icon mr-2"></span>
          Browse Projects
        </Button>
      </CardContent>
    </Card>
  );
};
