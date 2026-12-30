
import React from "react";
import { WelcomeSection } from "@/components/dashboard/WelcomeSection";
import { QuickConnect } from "@/components/dashboard/QuickConnect";
import { FeaturedProjects } from "@/components/dashboard/FeaturedProjects";
import { LearningTracks } from "@/components/dashboard/LearningTracks";
import { ErrorBoundary } from "@/components/ui/error-boundary";

const Dashboard = () => {
  return (
    <ErrorBoundary>
      <div className="container py-8 max-w-7xl space-y-8">
        <WelcomeSection />
        
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3">
          <div className="md:col-span-1">
            <ErrorBoundary>
              <QuickConnect />
            </ErrorBoundary>
          </div>
          
          <div className="md:col-span-1">
            <ErrorBoundary>
              <FeaturedProjects />
            </ErrorBoundary>
          </div>
          
          <div className="md:col-span-1 md:col-span-2 lg:col-span-1">
            <ErrorBoundary>
              <LearningTracks />
            </ErrorBoundary>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
};

export default Dashboard;
