
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface Project {
  name: string;
  author: string;
  views: number;
  status: 'active' | 'in-progress' | 'attention';
  description: string;
}

const projects: Project[] = [
  { 
    name: "Weather Station", 
    author: "maker42", 
    views: 2345, 
    status: 'active',
    description: "ESP32-based weather monitoring with web dashboard"
  },
  { 
    name: "Smart Garden", 
    author: "plant_lover", 
    views: 1876, 
    status: 'in-progress',
    description: "Automated irrigation system with soil sensors"
  },
  { 
    name: "Home Security", 
    author: "secure_dev", 
    views: 1432, 
    status: 'attention',
    description: "PIR motion detection with camera integration"
  },
];

const getStatusColor = (status: Project['status']) => {
  switch (status) {
    case 'active': return 'bg-green-500 text-white';
    case 'in-progress': return 'bg-blue-500 text-white';
    case 'attention': return 'bg-yellow-500 text-black';
  }
};

const getStatusIcon = (status: Project['status']) => {
  switch (status) {
    case 'active': return '✓';
    case 'in-progress': return '⏳';
    case 'attention': return '⚠';
  }
};

export const FeaturedProjects: React.FC = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center text-xl">
          Featured Projects
        </CardTitle>
        <p className="text-sm text-muted-foreground">Popular in the community</p>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-4">
          {projects.map((project) => (
            <div key={project.name} className="p-4 bg-muted/50 rounded-lg border hover:border-primary/50 transition-colors">
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-base">{project.name}</h3>
                    <Badge className={`${getStatusColor(project.status)} text-xs`}>
                      <span className="mr-1">{getStatusIcon(project.status)}</span>
                      {project.status}
                    </Badge>
                  </div>
                  <p className="text-sm mb-2">{project.description}</p>
                  <p className="text-xs text-muted-foreground">
                    by {project.author} • {project.views} views
                  </p>
                </div>
                <Button size="sm" variant="ghost">
                  ⋯
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
