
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
    icon: "🚀"
  },
  {
    title: "Sensor Projects",
    description: "Create projects with various sensors",
    difficulty: "Intermediate", 
    progress: 10,
    icon: "📡"
  },
  {
    title: "IoT Integration",
    description: "Connect your devices to the internet",
    difficulty: "Advanced",
    progress: 0,
    icon: "🌐"
  },
];

const getDifficultyColor = (difficulty: LearningTrack['difficulty']) => {
  switch (difficulty) {
    case 'Beginner': return 'bg-green-500 text-white';
    case 'Intermediate': return 'bg-yellow-500 text-black';
    case 'Advanced': return 'bg-red-500 text-white';
  }
};

export const LearningTracks: React.FC = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center text-xl">
          📚 Learning Tracks
        </CardTitle>
        <p className="text-sm text-muted-foreground">Guided projects to build skills</p>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-4">
          {tracks.map((track) => (
            <div key={track.title} className="p-4 bg-muted/50 rounded-lg border hover:border-primary/50 transition-colors">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-xl">{track.icon}</span>
                  <div>
                    <h3 className="font-semibold text-base">{track.title}</h3>
                    <p className="text-sm">{track.description}</p>
                  </div>
                </div>
                <Badge className={`${getDifficultyColor(track.difficulty)} text-xs`}>
                  {track.difficulty}
                </Badge>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">Progress</span>
                  <span className="text-xs font-bold">{track.progress}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className="bg-primary h-2 rounded-full transition-all duration-300" 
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
