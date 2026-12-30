
import React from "react";
import { toast } from "@/hooks/use-toast";
import { openFileDialog } from "@/utils/fileOperations";

interface ImportActionsProps {
  processImportedFile: (file: File) => Promise<string | null>;
}

export const useImportActions = ({ processImportedFile }: ImportActionsProps) => {
  // Handle importing files from user's computer
  const handleImport = () => {
    openFileDialog(".cpp,.h,.ino,.py,.js,.json", async (files) => {
      if (files.length > 0) {
        try {
          const result = await processImportedFile(files[0]);
          if (result) {
            toast({
              title: "File Imported",
              description: `${files[0].name} has been imported successfully.`
            });
          }
        } catch (error) {
          toast({
            title: "Import Failed",
            description: "Failed to import the file. Please try again.",
            variant: "destructive"
          });
        }
      }
    });
  };
  
  return {
    handleImport
  };
};
