
import React from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const WelcomeSection: React.FC = () => {
  return (
    <Card className="mb-8">
      <CardHeader className="text-center py-8">
        <h1 className="text-4xl font-bold mb-3">
          Welcome back! Ready to code?
        </h1>
        <p className="text-lg text-muted-foreground">
          Let's make something great tonight. Start a new project or resume where you left off.
        </p>
      </CardHeader>
      <CardContent className="flex justify-center gap-4 pb-8">
        <Button>
          Start New Project
        </Button>
        <Button variant="outline">
          Browse Projects
        </Button>
      </CardContent>
    </Card>
  );
};
