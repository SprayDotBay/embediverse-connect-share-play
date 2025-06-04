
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
    case 'active': return 'bg-gruvbox-green text-gruvbox-bg0';
    case 'in-progress': return 'bg-gruvbox-blue text-gruvbox-fg0';
    case 'attention': return 'bg-gruvbox-yellow text-gruvbox-bg0';
  }
};

const getStatusIcon = (status: Project['status']) => {
  switch (status) {
    case 'active': return '';
    case 'in-progress': return '';
    case 'attention': return '';
  }
};

export const FeaturedProjects: React.FC = () => {
  return (
    <Card className="gruvbox-card">
      <CardHeader className="border-b border-gruvbox-bg2">
        <CardTitle className="gruvbox-heading flex items-center text-xl">
          <span className="nerd-icon mr-3"></span>
          Featured Projects
        </CardTitle>
        <p className="gruvbox-muted text-sm">Popular in the community</p>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-4">
          {projects.map((project) => (
            <div key={project.name} className="p-4 bg-gruvbox-bg0 rounded-lg border border-gruvbox-bg2 hover:border-gruvbox-orange/50 transition-colors">
              <div className="flex justify-between items-start mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="gruvbox-heading text-base">{project.name}</h3>
                    <Badge className={`${getStatusColor(project.status)} text-xs font-gruvbox`}>
                      <span className="nerd-icon mr-1">{getStatusIcon(project.status)}</span>
                      {project.status}
                    </Badge>
                  </div>
                  <p className="gruvbox-text text-sm mb-2">{project.description}</p>
                  <p className="gruvbox-muted text-xs">
                    <span className="nerd-icon mr-1"></span>
                    by {project.author} • {project.views} views
                  </p>
                </div>
                <Button size="sm" variant="ghost" className="text-gruvbox-orange hover:bg-gruvbox-orange/10">
                  <span className="nerd-icon"></span>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
