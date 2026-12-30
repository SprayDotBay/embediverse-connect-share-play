import { useState, useCallback } from 'react';
import { toast } from "@/hooks/use-toast";

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export const useFileValidation = () => {
  const [validationResults, setValidationResults] = useState<Record<string, ValidationResult>>({});

  // Validate Arduino/C++ code
  const validateArduinoCode = useCallback((code: string, fileName: string): ValidationResult => {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Basic syntax checks
    if (!code.includes('void setup()') && !code.includes('void setup(')) {
      if (fileName.endsWith('.ino')) {
        errors.push('Arduino sketch must include setup() function');
      }
    }

    if (!code.includes('void loop()') && !code.includes('void loop(')) {
      if (fileName.endsWith('.ino')) {
        errors.push('Arduino sketch must include loop() function');
      }
    }

    // Check for common issues
    const lines = code.split('\n');
    lines.forEach((line, index) => {
      const lineNumber = index + 1;
      
      // Check for missing semicolons (basic check)
      if (line.trim() && 
          !line.trim().startsWith('//') && 
          !line.trim().startsWith('/*') && 
          !line.trim().startsWith('*') && 
          !line.trim().endsWith('{') && 
          !line.trim().endsWith('}') && 
          !line.trim().endsWith(';') && 
          !line.includes('#include') && 
          !line.includes('#define') && 
          !line.includes('#ifndef') && 
          !line.includes('#endif')) {
        warnings.push(`Line ${lineNumber}: Possible missing semicolon`);
      }

      // Check for Serial.begin without setup
      if (line.includes('Serial.begin') && !code.includes('void setup()')) {
        warnings.push(`Line ${lineNumber}: Serial.begin() should be in setup() function`);
      }
    });

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }, []);

  // Validate JSON files
  const validateJSON = useCallback((code: string): ValidationResult => {
    const errors: string[] = [];
    
    try {
      JSON.parse(code);
    } catch (error) {
      errors.push(`Invalid JSON: ${error instanceof Error ? error.message : 'Syntax error'}`);
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings: []
    };
  }, []);

  // Main validation function
  const validateFile = useCallback((code: string, fileName: string): ValidationResult => {
    if (fileName.endsWith('.json')) {
      return validateJSON(code);
    } else if (fileName.endsWith('.ino') || fileName.endsWith('.cpp') || fileName.endsWith('.h')) {
      return validateArduinoCode(code, fileName);
    }

    // Default validation for other file types
    return {
      isValid: true,
      errors: [],
      warnings: []
    };
  }, [validateJSON, validateArduinoCode]);

  // Validate file and store results
  const performValidation = useCallback((code: string, fileName: string) => {
    const result = validateFile(code, fileName);
    
    setValidationResults(prev => ({
      ...prev,
      [fileName]: result
    }));

    // Show toast for validation results
    if (result.errors.length > 0) {
      toast({
        title: "Validation Errors",
        description: `${result.errors.length} error(s) found in ${fileName}`,
        variant: "destructive"
      });
    } else if (result.warnings.length > 0) {
      toast({
        title: "Validation Warnings",
        description: `${result.warnings.length} warning(s) found in ${fileName}`,
      });
    } else {
      toast({
        title: "Validation Passed",
        description: `${fileName} validated successfully`,
      });
    }

    return result;
  }, [validateFile]);

  // Get validation result for a specific file
  const getValidationResult = useCallback((fileName: string): ValidationResult | null => {
    return validationResults[fileName] || null;
  }, [validationResults]);

  // Clear validation results
  const clearValidationResults = useCallback(() => {
    setValidationResults({});
  }, []);

  return {
    validationResults,
    validateFile,
    performValidation,
    getValidationResult,
    clearValidationResults
  };
};