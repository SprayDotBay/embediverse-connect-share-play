import { useState, useCallback } from 'react';
import { toast } from "@/hooks/use-toast";

export interface ErrorInfo {
  type: 'error' | 'warning' | 'info';
  message: string;
  file?: string;
  line?: number;
  timestamp: Date;
  id: string;
}

export const useErrorHandling = () => {
  const [errors, setErrors] = useState<ErrorInfo[]>([]);

  // Add a new error
  const addError = useCallback((error: Omit<ErrorInfo, 'id' | 'timestamp'>) => {
    const newError: ErrorInfo = {
      ...error,
      id: `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date()
    };

    setErrors(prev => [newError, ...prev.slice(0, 49)]); // Keep only last 50 errors

    // Show toast for errors
    if (error.type === 'error') {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    }

    return newError.id;
  }, []);

  // Remove an error by ID
  const removeError = useCallback((id: string) => {
    setErrors(prev => prev.filter(error => error.id !== id));
  }, []);

  // Clear all errors
  const clearErrors = useCallback(() => {
    setErrors([]);
  }, []);

  // Clear errors for a specific file
  const clearFileErrors = useCallback((fileName: string) => {
    setErrors(prev => prev.filter(error => error.file !== fileName));
  }, []);

  // Get errors for a specific file
  const getFileErrors = useCallback((fileName: string) => {
    return errors.filter(error => error.file === fileName);
  }, [errors]);

  // Handle different types of errors
  const handleSerialError = useCallback((message: string) => {
    addError({
      type: 'error',
      message: `Serial Communication: ${message}`,
      file: 'Serial Monitor'
    });
  }, [addError]);

  const handleBleError = useCallback((message: string) => {
    addError({
      type: 'error',
      message: `Bluetooth: ${message}`,
      file: 'BLE Connection'
    });
  }, [addError]);

  const handleCompilationError = useCallback((message: string, file?: string, line?: number) => {
    addError({
      type: 'error',
      message: `Compilation: ${message}`,
      file,
      line
    });
  }, [addError]);

  const handleNetworkError = useCallback((message: string, context?: string) => {
    addError({
      type: 'error',
      message: `Network: ${message}`,
      file: context
    });
  }, [addError]);

  // Export error log
  const exportErrors = useCallback(() => {
    const errorLog = errors.map(error => ({
      timestamp: error.timestamp.toISOString(),
      type: error.type,
      message: error.message,
      file: error.file || 'N/A',
      line: error.line || 'N/A'
    }));

    const blob = new Blob([JSON.stringify(errorLog, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'error_log.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Error Log Exported",
      description: "Error log has been exported to a JSON file.",
    });
  }, [errors]);

  return {
    errors,
    addError,
    removeError,
    clearErrors,
    clearFileErrors,
    getFileErrors,
    handleSerialError,
    handleBleError,
    handleCompilationError,
    handleNetworkError,
    exportErrors
  };
};