
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface LearningTrack {
  title: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  progress: number;
  icon: string;
}

const tracks: LearningTrack[] = [
  {
    title: "Getting Started",
    description: "For beginners learning the basics",
    difficulty: "Beginner",
    progress: 25,
    icon: ""
  },
  {
    title: "Sensor Projects",
    description: "Create projects with various sensors",
    difficulty: "Intermediate", 
    progress: 10,
    icon: ""
  },
  {
    title: "IoT Integration",
    description: "Connect your devices to the internet",
    difficulty: "Advanced",
    progress: 0,
    icon: ""
  },
];

const getDifficultyColor = (difficulty: LearningTrack['difficulty']) => {
  switch (difficulty) {
    case 'Beginner': return 'bg-gruvbox-green text-gruvbox-bg0';
    case 'Intermediate': return 'bg-gruvbox-yellow text-gruvbox-bg0';
    case 'Advanced': return 'bg-gruvbox-red text-gruvbox-fg0';
  }
};

export const LearningTracks: React.FC = () => {
  return (
    <Card className="gruvbox-card">
      <CardHeader className="border-b border-gruvbox-bg2">
        <CardTitle className="gruvbox-heading flex items-center text-xl">
          <span className="nerd-icon mr-3"></span>
          Learning Tracks
        </CardTitle>
        <p className="gruvbox-muted text-sm">Guided projects to build skills</p>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-4">
          {tracks.map((track) => (
            <div key={track.title} className="p-4 bg-gruvbox-bg0 rounded-lg border border-gruvbox-bg2 hover:border-gruvbox-blue/50 transition-colors">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <span className="nerd-icon text-gruvbox-orange text-xl">{track.icon}</span>
                  <div>
                    <h3 className="gruvbox-heading text-base">{track.title}</h3>
                    <p className="gruvbox-text text-sm">{track.description}</p>
                  </div>
                </div>
                <Badge className={`${getDifficultyColor(track.difficulty)} text-xs font-gruvbox`}>
                  {track.difficulty}
                </Badge>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="gruvbox-muted text-xs">Progress</span>
                  <span className="gruvbox-text text-xs font-bold">{track.progress}%</span>
                </div>
                <div className="w-full bg-gruvbox-bg2 rounded-full h-2">
                  <div 
                    className="bg-gruvbox-blue h-2 rounded-full transition-all duration-300" 
                    style={{ width: `${track.progress}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
