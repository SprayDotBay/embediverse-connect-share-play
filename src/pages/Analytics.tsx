import React from 'react';
import { AnalyticsDashboard } from '@/components/code-editor/AnalyticsDashboard';

const Analytics = () => {
  return (
    <div className="container py-8">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Comprehensive insights into your ESP32 device ecosystem
          </p>
        </div>
        
        <AnalyticsDashboard />
      </div>
    </div>
  );
};

export default Analytics;