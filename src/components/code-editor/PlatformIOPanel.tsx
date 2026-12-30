// PlatformIO Integration Panel - Project Gandalf Phase 2
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { AlertTriangle, Download, Plus, Search, Settings, Trash2, Zap } from 'lucide-react';
import { usePlatformIO, type PlatformIOLibrary, type PlatformIOProject } from '@/hooks/code-editor/usePlatformIO';
import { toast } from '@/hooks/use-toast';

interface PlatformIOPanelProps {
  onProjectGenerated?: (config: string) => void;
}

export const PlatformIOPanel: React.FC<PlatformIOPanelProps> = ({
  onProjectGenerated
}) => {
  const {
    currentProject,
    availableLibraries,
    isGenerating,
    generateProject,
    searchLibraries,
    addLibrary,
    removeLibrary,
    generateMultiTargetConfig,
    BOARD_DEFINITIONS
  } = usePlatformIO();

  const [projectName, setProjectName] = useState('my_esp32_project');
  const [selectedBoard, setSelectedBoard] = useState('esp32dev');
  const [selectedFramework, setSelectedFramework] = useState<'arduino' | 'esp-idf'>('arduino');
  const [librarySearch, setLibrarySearch] = useState('');
  const [searchResults, setSearchResults] = useState<PlatformIOLibrary[]>([]);
  const [multiTargets, setMultiTargets] = useState<string[]>(['esp32dev']);

  const handleGenerateProject = async () => {
    try {
      const config = await generateProject({
        name: projectName,
        framework: selectedFramework,
        platform: 'espressif32',
        board: selectedBoard,
        libraries: currentProject?.libraries || [],
        build_flags: ['-DCORE_DEBUG_LEVEL=4'],
        monitor_speed: 115200
      });

      onProjectGenerated?.(config);
      
      toast({
        title: "Project Generated",
        description: `PlatformIO project "${projectName}" created successfully`,
      });
    } catch (error) {
      console.error('Failed to generate project:', error);
    }
  };

  const handleLibrarySearch = async () => {
    if (!librarySearch.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      const results = await searchLibraries(librarySearch);
      setSearchResults(results);
    } catch (error) {
      console.error('Library search failed:', error);
    }
  };

  const handleAddLibrary = (library: PlatformIOLibrary) => {
    addLibrary(library);
    setSearchResults(prev => prev.filter(lib => lib.name !== library.name));
  };

  const handleRemoveLibrary = (libraryName: string) => {
    removeLibrary(libraryName);
  };

  const generateMultiTargetProject = () => {
    const config = generateMultiTargetConfig(multiTargets);
    onProjectGenerated?.(config);
    
    toast({
      title: "Multi-Target Project Generated",
      description: `Created configuration for ${multiTargets.length} targets`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Zap className="h-5 w-5 text-primary" />
        <h2 className="text-lg font-semibold">PlatformIO Integration</h2>
        <Badge variant="secondary">Gandalf Phase 2</Badge>
      </div>

      <Tabs defaultValue="project" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="project">Project</TabsTrigger>
          <TabsTrigger value="libraries">Libraries</TabsTrigger>
          <TabsTrigger value="multi-target">Multi-Target</TabsTrigger>
          <TabsTrigger value="config">Config</TabsTrigger>
        </TabsList>

        <TabsContent value="project" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Project Configuration
              </CardTitle>
              <CardDescription>
                Generate a complete PlatformIO project structure
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="project-name">Project Name</Label>
                  <Input
                    id="project-name"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="my_esp32_project"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Framework</Label>
                  <Select
                    value={selectedFramework}
                    onValueChange={(value: 'arduino' | 'esp-idf') => setSelectedFramework(value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="arduino">Arduino</SelectItem>
                      <SelectItem value="esp-idf">ESP-IDF</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Board</Label>
                <Select value={selectedBoard} onValueChange={setSelectedBoard}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(BOARD_DEFINITIONS).map(([key, board]) => (
                      <SelectItem key={key} value={key}>
                        {board.name} ({board.cpu_frequency}, {board.flash_size})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {currentProject?.libraries && currentProject.libraries.length > 0 && (
                <div className="space-y-2">
                  <Label>Selected Libraries</Label>
                  <div className="flex flex-wrap gap-2">
                    {currentProject.libraries.map((lib) => (
                      <Badge key={lib.name} variant="secondary" className="flex items-center gap-1">
                        {lib.name} v{lib.version}
                        <Trash2 
                          className="h-3 w-3 cursor-pointer hover:text-destructive" 
                          onClick={() => handleRemoveLibrary(lib.name)}
                        />
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <Button 
                onClick={handleGenerateProject} 
                disabled={isGenerating || !projectName.trim()}
                className="w-full"
              >
                {isGenerating ? "Generating..." : "Generate PlatformIO Project"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="libraries" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-4 w-4" />
                Library Manager
              </CardTitle>
              <CardDescription>
                Search and manage project dependencies
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Search libraries (e.g., ArduinoJson, WiFi, MQTT)"
                  value={librarySearch}
                  onChange={(e) => setLibrarySearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleLibrarySearch()}
                />
                <Button onClick={handleLibrarySearch} variant="outline">
                  <Search className="h-4 w-4" />
                </Button>
              </div>

              <ScrollArea className="h-64 w-full border rounded-lg p-4">
                {searchResults.length > 0 ? (
                  <div className="space-y-3">
                    {searchResults.map((library) => (
                      <div key={library.name} className="flex items-start justify-between p-3 border rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">{library.name}</h4>
                            <Badge variant="outline">v{library.version}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {library.description}
                          </p>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {library.keywords.slice(0, 3).map((keyword) => (
                              <Badge key={keyword} variant="secondary" className="text-xs">
                                {keyword}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => handleAddLibrary(library)}
                          disabled={currentProject?.libraries.some(lib => lib.name === library.name)}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center text-muted-foreground py-8">
                    {librarySearch ? 'No libraries found' : 'Search for libraries to add to your project'}
                  </div>
                )}
              </ScrollArea>

              <div className="space-y-2">
                <Label>Popular Libraries</Label>
                <div className="flex flex-wrap gap-2">
                  {availableLibraries.slice(0, 5).map((library) => (
                    <Button
                      key={library.name}
                      variant="outline"
                      size="sm"
                      onClick={() => handleAddLibrary(library)}
                      disabled={currentProject?.libraries.some(lib => lib.name === library.name)}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      {library.name}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="multi-target" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Multi-Target Deployment</CardTitle>
              <CardDescription>
                Configure project for multiple ESP32 variants
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Target Boards</Label>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(BOARD_DEFINITIONS).map(([key, board]) => (
                    <label key={key} className="flex items-center space-x-2 p-2 border rounded cursor-pointer hover:bg-accent">
                      <input
                        type="checkbox"
                        checked={multiTargets.includes(key)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setMultiTargets(prev => [...prev, key]);
                          } else {
                            setMultiTargets(prev => prev.filter(t => t !== key));
                          }
                        }}
                      />
                      <div>
                        <div className="font-medium text-sm">{board.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {board.cpu_frequency} • {board.flash_size}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {multiTargets.length > 1 && (
                <div className="p-3 bg-muted rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="h-4 w-4 text-yellow-500" />
                    <span className="font-medium text-sm">Multi-Target Configuration</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Selected {multiTargets.length} targets. Each will have its own build environment.
                  </p>
                </div>
              )}

              <Button 
                onClick={generateMultiTargetProject}
                disabled={multiTargets.length === 0}
                className="w-full"
              >
                Generate Multi-Target Config
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="config" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Advanced Configuration</CardTitle>
              <CardDescription>
                Build flags, upload settings, and more
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-muted rounded-lg">
                  <h4 className="font-medium mb-2">Current Configuration</h4>
                  {currentProject ? (
                    <div className="space-y-2 text-sm">
                      <div>Project: <span className="font-mono">{currentProject.name}</span></div>
                      <div>Framework: <span className="font-mono">{currentProject.framework}</span></div>
                      <div>Platform: <span className="font-mono">{currentProject.platform}</span></div>
                      <div>Board: <span className="font-mono">{currentProject.board}</span></div>
                      <div>Libraries: <span className="font-mono">{currentProject.libraries.length}</span></div>
                    </div>
                  ) : (
                    <p className="text-muted-foreground text-sm">No project configured</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};