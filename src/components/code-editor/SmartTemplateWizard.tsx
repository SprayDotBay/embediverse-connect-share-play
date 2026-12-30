// Smart Template Wizard - Project Gandalf Phase 1
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Wifi, 
  Bluetooth, 
  Camera, 
  Cpu, 
  Zap, 
  AlertTriangle,
  Sparkles,
  Brain,
  Radio,
  Shield
} from 'lucide-react';
import { useSmartTemplateEngine, ProjectRequirements, TemplateRecommendation } from '@/hooks/code-editor/useSmartTemplateEngine';

interface SmartTemplateWizardProps {
  onTemplateSelect: (templateId: string, templateCode: string) => void;
  onClose: () => void;
}

export const SmartTemplateWizard: React.FC<SmartTemplateWizardProps> = ({
  onTemplateSelect,
  onClose
}) => {
  const {
    detectedHardware,
    recommendations,
    isAnalyzing,
    detectHardware,
    analyzeProject,
    getCompatibilityWarnings,
    HARDWARE_PROFILES
  } = useSmartTemplateEngine();

  const [currentStep, setCurrentStep] = useState(0);
  const [requirements, setRequirements] = useState<Partial<ProjectRequirements>>({
    connectivity: [],
    sensors: [],
    actuators: [],
    protocols: [],
    features: [],
    power_requirements: 'mains',
    deployment: 'indoor'
  });

  useEffect(() => {
    detectHardware();
  }, [detectHardware]);

  const handleRequirementChange = <K extends keyof ProjectRequirements>(key: K, value: ProjectRequirements[K]) => {
    setRequirements(prev => ({ ...prev, [key]: value }));
  };

  const handleArrayToggle = (key: keyof ProjectRequirements, value: string) => {
    setRequirements(prev => {
      const currentArray = (prev[key] as string[]) || [];
      const newArray = currentArray.includes(value)
        ? currentArray.filter(item => item !== value)
        : [...currentArray, value];
      return { ...prev, [key]: newArray };
    });
  };

  const handleAnalyze = async () => {
    if (requirements as ProjectRequirements) {
      await analyzeProject(requirements as ProjectRequirements);
      setCurrentStep(2);
    }
  };

  const renderHardwareDetection = () => (
    <div className="space-y-6">
      <div className="text-center">
        <Sparkles className="h-12 w-12 text-primary mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">Hardware Detection</h3>
        <p className="text-muted-foreground">Let's identify your ESP32 hardware for optimal template suggestions</p>
      </div>

      {detectedHardware ? (
        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Cpu className="h-5 w-5" />
              {detectedHardware.chipset}
            </CardTitle>
            <CardDescription>
              Detected hardware with advanced capabilities
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {detectedHardware.features.map(feature => (
                <Badge key={feature} variant="secondary">
                  {feature}
                </Badge>
              ))}
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Wifi className="h-4 w-4" />
                <span className={detectedHardware.capabilities.wifi ? 'text-green-600' : 'text-muted-foreground'}>
                  WiFi {detectedHardware.capabilities.wifi ? '✓' : '✗'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Bluetooth className="h-4 w-4" />
                <span className={detectedHardware.capabilities.bluetooth ? 'text-green-600' : 'text-muted-foreground'}>
                  Bluetooth {detectedHardware.capabilities.bluetooth ? '✓' : '✗'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Camera className="h-4 w-4" />
                <span className={detectedHardware.capabilities.camera ? 'text-green-600' : 'text-muted-foreground'}>
                  Camera {detectedHardware.capabilities.camera ? '✓' : '✗'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Brain className="h-4 w-4" />
                <span className={detectedHardware.capabilities.ai_acceleration ? 'text-green-600' : 'text-muted-foreground'}>
                  AI Acceleration {detectedHardware.capabilities.ai_acceleration ? '✓' : '✗'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Radio className="h-4 w-4" />
                <span className={detectedHardware.capabilities.zigbee ? 'text-green-600' : 'text-muted-foreground'}>
                  Zigbee {detectedHardware.capabilities.zigbee ? '✓' : '✗'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                <span className={detectedHardware.capabilities.matter ? 'text-green-600' : 'text-muted-foreground'}>
                  Matter {detectedHardware.capabilities.matter ? '✓' : '✗'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="text-center py-8">
          <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-muted-foreground">Detecting hardware...</p>
        </div>
      )}

      <div className="space-y-4">
        <p className="text-sm text-muted-foreground">Or manually select your hardware:</p>
        <Select onValueChange={(value) => setCurrentStep(1)}>
          <SelectTrigger>
            <SelectValue placeholder="Select ESP32 variant" />
          </SelectTrigger>
          <SelectContent>
            {Object.keys(HARDWARE_PROFILES).map(chipset => (
              <SelectItem key={chipset} value={chipset}>
                {chipset}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex justify-between">
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button 
          onClick={() => setCurrentStep(1)} 
          disabled={!detectedHardware}
        >
          Next: Project Requirements
        </Button>
      </div>
    </div>
  );

  const renderRequirementsForm = () => (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-lg font-semibold mb-2">Project Requirements</h3>
        <p className="text-muted-foreground">Tell us about your project for personalized recommendations</p>
      </div>

      <Tabs defaultValue="connectivity" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="connectivity">Connectivity</TabsTrigger>
          <TabsTrigger value="features">Features</TabsTrigger>
          <TabsTrigger value="sensors">I/O</TabsTrigger>
          <TabsTrigger value="deployment">Deployment</TabsTrigger>
        </TabsList>

        <TabsContent value="connectivity" className="space-y-4">
          <h4 className="font-medium">Connectivity Requirements</h4>
          <div className="grid grid-cols-2 gap-4">
            {['wifi', 'bluetooth', 'zigbee', 'thread', 'lora'].map(conn => (
              <div key={conn} className="flex items-center space-x-2">
                <Checkbox
                  id={conn}
                  checked={(requirements.connectivity || []).includes(conn as ProjectRequirements['connectivity'][number])}
                  onCheckedChange={() => handleArrayToggle('connectivity', conn)}
                />
                <label htmlFor={conn} className="text-sm capitalize">{conn}</label>
              </div>
            ))}
          </div>

          <h4 className="font-medium mt-6">Communication Protocols</h4>
          <div className="grid grid-cols-2 gap-4">
            {['http', 'mqtt', 'websocket', 'matter', 'modbus'].map(protocol => (
              <div key={protocol} className="flex items-center space-x-2">
                <Checkbox
                  id={protocol}
                  checked={(requirements.protocols || []).includes(protocol as ProjectRequirements['protocols'][number])}
                  onCheckedChange={() => handleArrayToggle('protocols', protocol)}
                />
                <label htmlFor={protocol} className="text-sm uppercase">{protocol}</label>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="features" className="space-y-4">
          <h4 className="font-medium">Advanced Features</h4>
          <div className="grid grid-cols-2 gap-4">
            {['camera', 'display', 'audio', 'ai', 'security'].map(feature => (
              <div key={feature} className="flex items-center space-x-2">
                <Checkbox
                  id={feature}
                  checked={(requirements.features || []).includes(feature as ProjectRequirements['features'][number])}
                  onCheckedChange={() => handleArrayToggle('features', feature)}
                />
                <label htmlFor={feature} className="text-sm capitalize">{feature}</label>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="sensors" className="space-y-4">
          <h4 className="font-medium">Sensors & Actuators</h4>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Sensors (comma-separated)</label>
              <input
                type="text"
                className="w-full mt-1 px-3 py-2 border rounded-md bg-background"
                placeholder="temperature, humidity, motion, light"
                onChange={(e) => handleRequirementChange('sensors', e.target.value.split(',').map(s => s.trim()))}
              />
            </div>
            <div>
              <label className="text-sm font-medium">Actuators (comma-separated)</label>
              <input
                type="text"
                className="w-full mt-1 px-3 py-2 border rounded-md bg-background"
                placeholder="led, servo, relay, buzzer"
                onChange={(e) => handleRequirementChange('actuators', e.target.value.split(',').map(s => s.trim()))}
              />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="deployment" className="space-y-4">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Power Requirements</label>
              <Select onValueChange={(value) => handleRequirementChange('power_requirements', value as ProjectRequirements['power_requirements'])}>
                <SelectTrigger>
                  <SelectValue placeholder="Select power source" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="battery">Battery Powered</SelectItem>
                  <SelectItem value="mains">Mains Power</SelectItem>
                  <SelectItem value="solar">Solar Power</SelectItem>
                  <SelectItem value="hybrid">Hybrid Power</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium">Deployment Environment</label>
              <Select onValueChange={(value) => handleRequirementChange('deployment', value as ProjectRequirements['deployment'])}>
                <SelectTrigger>
                  <SelectValue placeholder="Select deployment" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="indoor">Indoor</SelectItem>
                  <SelectItem value="outdoor">Outdoor</SelectItem>
                  <SelectItem value="mobile">Mobile</SelectItem>
                  <SelectItem value="fixed">Fixed Installation</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <div className="flex justify-between">
        <Button variant="outline" onClick={() => setCurrentStep(0)}>Back</Button>
        <Button onClick={handleAnalyze} disabled={isAnalyzing}>
          {isAnalyzing ? 'Analyzing...' : 'Generate Templates'}
        </Button>
      </div>
    </div>
  );

  const renderRecommendations = () => {
    const warnings = detectedHardware && requirements as ProjectRequirements 
      ? getCompatibilityWarnings(detectedHardware, requirements as ProjectRequirements)
      : [];

    return (
      <div className="space-y-6">
        <div className="text-center mb-6">
          <h3 className="text-lg font-semibold mb-2">Smart Template Recommendations</h3>
          <p className="text-muted-foreground">AI-powered templates tailored to your project</p>
        </div>

        {warnings.length > 0 && (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-1">
                {warnings.map((warning, index) => (
                  <div key={index}>⚠️ {warning}</div>
                ))}
              </div>
            </AlertDescription>
          </Alert>
        )}

        <div className="space-y-4">
          {recommendations.map((template, index) => (
            <Card key={template.template_id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-base">{template.name}</CardTitle>
                    <CardDescription>{template.description}</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={template.difficulty === 'beginner' ? 'default' : 
                           template.difficulty === 'intermediate' ? 'secondary' : 'destructive'}>
                      {template.difficulty}
                    </Badge>
                    <div className="text-right">
                      <div className="text-xs text-muted-foreground">Compatibility</div>
                      <div className="text-sm font-medium">{template.compatibility_score}%</div>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-1">
                    {template.features.map(feature => (
                      <Badge key={feature} variant="outline" className="text-xs">
                        {feature}
                      </Badge>
                    ))}
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4 text-xs">
                    <div>
                      <div className="text-muted-foreground">Memory Usage</div>
                      <Progress value={template.estimated_memory} className="h-2 mt-1" />
                      <div className="mt-1">{template.estimated_memory}%</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Power</div>
                      <div className="flex items-center gap-1 mt-1">
                        <Zap className="h-3 w-3" />
                        <span className="capitalize">{template.power_consumption}</span>
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Libraries</div>
                      <div className="mt-1">{template.required_libraries.length} required</div>
                    </div>
                  </div>

                  <Button 
                    className="w-full" 
                    onClick={() => onTemplateSelect(template.template_id, '')}
                  >
                    Use This Template
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex justify-between">
          <Button variant="outline" onClick={() => setCurrentStep(1)}>Back</Button>
          <Button variant="outline" onClick={onClose}>Close</Button>
        </div>
      </div>
    );
  };

  const steps = [
    { title: 'Hardware Detection', content: renderHardwareDetection },
    { title: 'Requirements', content: renderRequirementsForm },
    { title: 'Recommendations', content: renderRecommendations }
  ];

  return (
    <div className="w-full max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold">Smart Template Wizard</h2>
          <Badge variant="secondary" className="bg-gradient-to-r from-purple-500 to-blue-500 text-white">
            🧙‍♂️ Project Gandalf
          </Badge>
        </div>
        
        <div className="flex items-center space-x-4">
          {steps.map((step, index) => (
            <React.Fragment key={index}>
              <div className={`flex items-center space-x-2 ${
                index <= currentStep ? 'text-primary' : 'text-muted-foreground'
              }`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${
                  index <= currentStep ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground'
                }`}>
                  {index + 1}
                </div>
                <span className="text-sm font-medium">{step.title}</span>
              </div>
              {index < steps.length - 1 && (
                <div className={`h-px flex-1 ${
                  index < currentStep ? 'bg-primary' : 'bg-muted-foreground'
                }`} />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      <Card>
        <CardContent className="p-6">
          {steps[currentStep].content()}
        </CardContent>
      </Card>
    </div>
  );
};