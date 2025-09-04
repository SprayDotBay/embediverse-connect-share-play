
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route } from "react-router-dom";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { ThemeProvider } from "@/providers/ThemeProvider";
import { BleProvider } from "@/hooks/ble/BleContext";
import { AppSidebar } from "@/components/AppSidebar";
import { ErrorBoundary } from "@/components/ui/error-boundary";
import { lazy, Suspense } from "react";
import { LoadingCard } from "@/components/ui/loading-card";

// Lazy load pages for better performance
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Devices = lazy(() => import("./pages/Devices"));
const Projects = lazy(() => import("./pages/Projects"));
const CodeEditor = lazy(() => import("./pages/CodeEditor"));
const DataViz = lazy(() => import("./pages/DataViz"));
const PlantMonitor = lazy(() => import("./pages/PlantMonitor"));
const WifiManager = lazy(() => import("./pages/WifiManager"));
const Community = lazy(() => import("./pages/Community"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <BleProvider>
            <Toaster />
            <Sonner />
            <SidebarProvider>
              <div className="min-h-screen flex w-full">
                <AppSidebar />
                <main className="flex-1">
                  <header className="flex items-center p-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                    <SidebarTrigger aria-label="Toggle sidebar" />
                    <h2 className="ml-4 text-lg font-semibold sr-only">
                      ESP32 IoT Platform
                    </h2>
                  </header>
                  <div className="p-1">
                    <Suspense fallback={
                      <div className="container py-8 max-w-7xl">
                        <LoadingCard showHeader lines={8} className="mb-6" />
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                          <LoadingCard />
                          <LoadingCard />
                          <LoadingCard />
                        </div>
                      </div>
                    }>
                      <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/devices" element={<Devices />} />
                        <Route path="/projects" element={<Projects />} />
                        <Route path="/editor" element={<CodeEditor />} />
                        <Route path="/data" element={<DataViz />} />
                        <Route path="/plants" element={<PlantMonitor />} />
                        <Route path="/wifi" element={<WifiManager />} />
                        <Route path="/community" element={<Community />} />
                        <Route path="*" element={<NotFound />} />
                      </Routes>
                    </Suspense>
                  </div>
                </main>
              </div>
            </SidebarProvider>
          </BleProvider>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
