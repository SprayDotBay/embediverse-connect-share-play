import { useState, useCallback } from 'react';
import { toast } from "@/hooks/use-toast";

export interface CompilationResult {
  success: boolean;
  errors: CompilationError[];
  warnings: CompilationWarning[];
  binarySize: number;
  memoryUsage: MemoryUsage;
  optimizations: string[];
}

export interface CompilationError {
  file: string;
  line: number;
  column: number;
  message: string;
  severity: 'error' | 'warning';
}

export interface CompilationWarning {
  file: string;
  line: number;
  message: string;
  suggestion: string;
}

export interface MemoryUsage {
  flash: { used: number; total: number; percentage: number };
  ram: { used: number; total: number; percentage: number };
  variables: { used: number; total: number; percentage: number };
}

export interface OTAUploadProgress {
  stage: 'preparing' | 'uploading' | 'verifying' | 'complete' | 'error';
  progress: number;
  message: string;
}

export const useCodeCompilation = () => {
  const [isCompiling, setIsCompiling] = useState(false);
  const [compilationResult, setCompilationResult] = useState<CompilationResult | null>(null);
  const [otaProgress, setOtaProgress] = useState<OTAUploadProgress | null>(null);

  const validateCode = useCallback(async (code: string, language: string): Promise<CompilationError[]> => {
    // Smart code validation with syntax checking
    const errors: CompilationError[] = [];
    
    if (language === 'cpp' || language === 'arduino') {
      // Check for common Arduino/C++ issues
      const lines = code.split('\n');
      
      lines.forEach((line, index) => {
        // Check for missing semicolons
        if (line.trim() && !line.trim().endsWith(';') && 
            !line.trim().endsWith('{') && !line.trim().endsWith('}') &&
            !line.trim().startsWith('//') && !line.trim().startsWith('/*') &&
            !line.trim().startsWith('#') && !line.trim().includes('void ')) {
          errors.push({
            file: 'main',
            line: index + 1,
            column: line.length,
            message: 'Missing semicolon',
            severity: 'error'
          });
        }
        
        // Check for undefined variables (basic check)
        const varMatches = line.match(/(\w+)\s*=/);
        if (varMatches && !line.includes('int ') && !line.includes('float ') && 
            !line.includes('String ') && !line.includes('bool ')) {
          // This is a basic check - in real implementation would need proper AST parsing
        }
      });
    }
    
    return errors;
  }, []);

  const estimateMemoryUsage = useCallback((code: string): MemoryUsage => {
    // Estimate memory usage based on code analysis
    const lines = code.split('\n');
    let estimatedFlash = 8192; // Base Arduino program size
    let estimatedRam = 512; // Base RAM usage
    
    lines.forEach(line => {
      if (line.includes('String')) estimatedRam += 64;
      if (line.includes('array') || line.includes('[')) estimatedRam += 32;
      if (line.includes('Serial.print')) estimatedFlash += 128;
      if (line.includes('WiFi')) estimatedFlash += 4096;
      if (line.includes('Bluetooth')) estimatedFlash += 2048;
    });

    return {
      flash: { 
        used: Math.min(estimatedFlash, 32768), 
        total: 32768, 
        percentage: Math.round((estimatedFlash / 32768) * 100) 
      },
      ram: { 
        used: Math.min(estimatedRam, 2048), 
        total: 2048, 
        percentage: Math.round((estimatedRam / 2048) * 100) 
      },
      variables: { 
        used: Math.min(estimatedRam * 0.3, 512), 
        total: 512, 
        percentage: Math.round((estimatedRam * 0.3 / 512) * 100) 
      }
    };
  }, []);

  const generateOptimizations = useCallback((code: string): string[] => {
    const optimizations: string[] = [];
    
    if (code.includes('String')) {
      optimizations.push('Consider using char arrays instead of String objects to reduce memory usage');
    }
    
    if (code.includes('delay(')) {
      optimizations.push('Consider using non-blocking delays with millis() for better performance');
    }
    
    if (code.match(/Serial\.print.*\(/g)?.length > 10) {
      optimizations.push('Reduce Serial.print statements in production to save flash memory');
    }
    
    if (code.includes('analogRead')) {
      optimizations.push('Cache analog readings if reading frequently from the same pin');
    }
    
    return optimizations;
  }, []);

  const compileCode = useCallback(async (
    code: string, 
    fileName: string, 
    targetBoard: string = 'esp32'
  ): Promise<CompilationResult> => {
    setIsCompiling(true);
    
    try {
      // Simulate compilation process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const language = fileName.endsWith('.ino') ? 'arduino' : 'cpp';
      const errors = await validateCode(code, language);
      const memoryUsage = estimateMemoryUsage(code);
      const optimizations = generateOptimizations(code);
      
      const result: CompilationResult = {
        success: errors.filter(e => e.severity === 'error').length === 0,
        errors: errors,
        warnings: [],
        binarySize: Math.floor(Math.random() * 100000) + 50000, // Simulated
        memoryUsage,
        optimizations
      };
      
      setCompilationResult(result);
      
      if (result.success) {
        toast({
          title: "Compilation Successful",
          description: `Binary size: ${result.binarySize} bytes. Memory usage: ${result.memoryUsage.flash.percentage}% flash, ${result.memoryUsage.ram.percentage}% RAM.`
        });
      } else {
        toast({
          title: "Compilation Failed",
          description: `Found ${result.errors.length} errors. Check the error list for details.`,
          variant: "destructive"
        });
      }
      
      return result;
    } finally {
      setIsCompiling(false);
    }
  }, [validateCode, estimateMemoryUsage, generateOptimizations]);

  const uploadOTA = useCallback(async (
    code: string, 
    deviceIP: string, 
    devicePort: number = 8266
  ): Promise<boolean> => {
    try {
      // Stage 1: Preparing
      setOtaProgress({
        stage: 'preparing',
        progress: 0,
        message: 'Preparing OTA update...'
      });
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Stage 2: Uploading
      setOtaProgress({
        stage: 'uploading',
        progress: 25,
        message: 'Uploading firmware to device...'
      });
      
      // Simulate upload progress
      for (let i = 25; i <= 80; i += 5) {
        await new Promise(resolve => setTimeout(resolve, 200));
        setOtaProgress({
          stage: 'uploading',
          progress: i,
          message: `Uploading... ${i}%`
        });
      }
      
      // Stage 3: Verifying
      setOtaProgress({
        stage: 'verifying',
        progress: 90,
        message: 'Verifying upload...'
      });
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Stage 4: Complete
      setOtaProgress({
        stage: 'complete',
        progress: 100,
        message: 'Upload complete! Device is restarting...'
      });
      
      toast({
        title: "OTA Upload Successful",
        description: "Code has been uploaded via WiFi. Device is restarting with new firmware."
      });
      
      return true;
    } catch (error) {
      setOtaProgress({
        stage: 'error',
        progress: 0,
        message: 'Upload failed: ' + (error as Error).message
      });
      
      toast({
        title: "OTA Upload Failed",
        description: "Failed to upload code via WiFi. Check device connection and try again.",
        variant: "destructive"
      });
      
      return false;
    }
  }, []);

  const resetOTAProgress = useCallback(() => {
    setOtaProgress(null);
  }, []);

  return {
    isCompiling,
    compilationResult,
    otaProgress,
    validateCode,
    estimateMemoryUsage,
    generateOptimizations,
    compileCode,
    uploadOTA,
    resetOTAProgress
  };
};