import { useCallback, useMemo } from 'react';
import { useCodeEditorStore } from '@/stores/codeEditorStore';
import { toast } from '@/hooks/use-toast';
import { debounce } from 'lodash-es';

export const useOptimizedCodeEditor = () => {
  const {
    files,
    activeFilePath,
    openTabs,
    isCompiling,
    isUploading,
    uploadProgress,
    compilationOutput,
    createFile,
    updateFile,
    deleteFile,
    openFile,
    closeFile,
    setActiveFile,
    setCompiling,
    setUploading,
    addCompilationOutput,
    clearCompilationOutput,
  } = useCodeEditorStore();

  // Get active file content with memoization
  const activeFile = useMemo(() => {
    return activeFilePath ? files[activeFilePath] : null;
  }, [files, activeFilePath]);

  // Debounced file content update to prevent excessive re-renders
  const debouncedUpdateFile = useMemo(
    () => debounce((path: string, content: string) => {
      updateFile(path, content);
    }, 300),
    [updateFile]
  );

  // Optimized code change handler
  const handleCodeChange = useCallback((value: string | undefined) => {
    if (value !== undefined && activeFilePath) {
      debouncedUpdateFile(activeFilePath, value);
    }
  }, [activeFilePath, debouncedUpdateFile]);

  // Editor actions with proper error handling
  const handleVerify = useCallback(async () => {
    if (!activeFile) {
      toast({
        title: "No Active File",
        description: "Please select a file to verify.",
        variant: "destructive"
      });
      return;
    }

    setCompiling(true);
    clearCompilationOutput();
    
    try {
      // Simulate compilation
      addCompilationOutput("Starting compilation...");
      addCompilationOutput(`Compiling ${activeFile.name}...`);
      
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      addCompilationOutput("Compilation successful!");
      toast({
        title: "Code Verification",
        description: "Code verified successfully. No errors found.",
      });
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : "Unknown error";
      addCompilationOutput(`Error: ${errorMsg}`);
      toast({
        title: "Compilation Failed",
        description: errorMsg,
        variant: "destructive"
      });
    } finally {
      setCompiling(false);
    }
  }, [activeFile, setCompiling, clearCompilationOutput, addCompilationOutput]);

  const handleUpload = useCallback(async (isDeviceConnected: boolean) => {
    if (!isDeviceConnected) {
      toast({
        title: "Connection Required",
        description: "Please connect to a device before uploading.",
        variant: "destructive"
      });
      return;
    }

    if (!activeFile) {
      toast({
        title: "No Active File", 
        description: "Please select a file to upload.",
        variant: "destructive"
      });
      return;
    }

    setUploading(true, 0);
    
    try {
      toast({
        title: "Upload Started",
        description: "Uploading code to connected device...",
      });
      
      // Simulate upload progress
      for (let i = 0; i <= 100; i += 10) {
        setUploading(true, i);
        await new Promise(resolve => setTimeout(resolve, 200));
      }
      
      toast({
        title: "Upload Complete",
        description: "Code was successfully uploaded to the device.",
      });
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : "Upload failed";
      toast({
        title: "Upload Failed",
        description: errorMsg,
        variant: "destructive"
      });
    } finally {
      setUploading(false, 0);
    }
  }, [activeFile, setUploading]);

  const handleFormat = useCallback(() => {
    if (!activeFile) {
      toast({
        title: "No Active File",
        description: "Please select a file to format.",
        variant: "destructive"
      });
      return;
    }
    
    // Simple formatting for C++ code
    const formatted = activeFile.content
      .replace(/\{\s*\n/g, '{\n  ')
      .replace(/\n\s*\}/g, '\n}')
      .replace(/;\s*\n/g, ';\n');
    
    if (activeFilePath) {
      updateFile(activeFilePath, formatted);
      toast({
        title: "Code Formatting",
        description: "Code formatted successfully.",
      });
    }
  }, [activeFile, activeFilePath, updateFile]);

  const handleSave = useCallback(() => {
    if (!activeFile) {
      toast({
        title: "No Active File",
        description: "Please select a file to save.",
        variant: "destructive"
      });
      return;
    }

    // Mark file as saved (remove modified flag)
    if (activeFilePath) {
      updateFile(activeFilePath, activeFile.content);
      toast({
        title: "File Saved",
        description: `${activeFile.name} saved successfully.`,
      });
    }
  }, [activeFile, activeFilePath, updateFile]);

  // Tab management
  const handleTabClose = useCallback((path: string) => {
    const file = files[path];
    if (file?.isModified) {
      // In a real app, show a confirmation dialog
      if (window.confirm(`${file.name} has unsaved changes. Close anyway?`)) {
        closeFile(path);
      }
    } else {
      closeFile(path);
    }
  }, [files, closeFile]);

  return {
    // State
    files,
    activeFile,
    activeFilePath,
    openTabs,
    isCompiling,
    isUploading,
    uploadProgress,
    compilationOutput,
    
    // Actions
    createFile,
    deleteFile,
    openFile,
    closeFile: handleTabClose,
    setActiveFile,
    handleCodeChange,
    
    // Editor actions
    handleVerify,
    handleUpload,
    handleFormat,
    handleSave,
  };
};