
import React from "react";
import { CodeEditorProvider } from "@/contexts/CodeEditorContext";
import { CodeEditorHeader } from "@/components/code-editor/CodeEditorHeader";
import { FileExplorer } from "@/components/code-editor/file-explorer/FileExplorer";
import { CodeEditorPanel } from "@/components/code-editor/CodeEditorPanel";
import { DeviceControlPanel } from "@/components/code-editor/DeviceControlPanel";
import { PlatformIOPanel } from "@/components/code-editor/PlatformIOPanel";
import { AdvancedDebuggingPanel } from "@/components/code-editor/AdvancedDebuggingPanel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCodeEditor } from "@/contexts/CodeEditorContext";

const CodeEditorContent: React.FC = () => {
  return (
    <div className="container py-8">
      <div className="flex flex-col gap-6 h-[calc(100vh-12rem)]">
        <CodeEditorHeader />

        <div className="grid gap-6 grid-cols-6 h-full">
          {/* File Explorer */}
          <div className="col-span-1">
            <FileExplorer />
          </div>

          {/* Code Editor Panel */}
          <div className="col-span-3">
            <CodeEditorPanel />
          </div>

          {/* Right Panel with Tabs */}
          <div className="col-span-2">
            <Tabs defaultValue="device" className="h-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="device">Device</TabsTrigger>
                <TabsTrigger value="debug">Debug</TabsTrigger>
                <TabsTrigger value="platformio">PlatformIO</TabsTrigger>
              </TabsList>
              
              <TabsContent value="device" className="h-[calc(100%-2.5rem)]">
                <DeviceControlPanel />
              </TabsContent>
              
              <TabsContent value="debug" className="h-[calc(100%-2.5rem)]">
                <AdvancedDebuggingPanel />
              </TabsContent>
              
              <TabsContent value="platformio" className="h-[calc(100%-2.5rem)]">
                <PlatformIOPanel />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
};

const CodeEditor: React.FC = () => {
  return (
    <CodeEditorProvider>
      <CodeEditorContent />
    </CodeEditorProvider>
  );
};

export default CodeEditor;
