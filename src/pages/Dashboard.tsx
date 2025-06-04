
import React from "react";
import { WelcomeSection } from "@/components/dashboard/WelcomeSection";
import { QuickConnect } from "@/components/dashboard/QuickConnect";
import { FeaturedProjects } from "@/components/dashboard/FeaturedProjects";
import { LearningTracks } from "@/components/dashboard/LearningTracks";

const Dashboard = () => {
  return (
    <div className="min-h-screen bg-gruvbox-bg0 text-gruvbox-fg1">
      <div className="container py-8 max-w-7xl">
        <WelcomeSection />
        
        <div className="grid gap-6 lg:grid-cols-3 xl:grid-cols-3">
          <div className="lg:col-span-1">
            <QuickConnect />
          </div>
          
          <div className="lg:col-span-1">
            <FeaturedProjects />
          </div>
          
          <div className="lg:col-span-1">
            <LearningTracks />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
