import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

export interface FileItem {
  path: string;
  name: string;
  content: string;
  language: string;
  isModified: boolean;
  lastModified: Date;
}

export interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  files: Record<string, string>;
  category: 'basic' | 'sensor' | 'iot' | 'advanced';
}

export interface CodeEditorState {
  // Files and projects
  files: Record<string, FileItem>;
  activeFilePath: string | null;
  openTabs: string[];
  
  // Editor state
  fontSize: number;
  wordWrap: boolean;
  showMinimap: boolean;
  theme: 'vs-dark' | 'vs-light';
  
  // Compilation and upload
  isCompiling: boolean;
  isUploading: boolean;
  compilationOutput: string[];
  uploadProgress: number;
  
  // Actions
  createFile: (path: string, content?: string) => void;
  updateFile: (path: string, content: string) => void;
  deleteFile: (path: string) => void;
  openFile: (path: string) => void;
  closeFile: (path: string) => void;
  setActiveFile: (path: string | null) => void;
  
  // Editor actions
  updateEditorSettings: (settings: Partial<Pick<CodeEditorState, 'fontSize' | 'wordWrap' | 'showMinimap' | 'theme'>>) => void;
  setCompiling: (compiling: boolean) => void;
  setUploading: (uploading: boolean, progress?: number) => void;
  addCompilationOutput: (output: string) => void;
  clearCompilationOutput: () => void;
  
  // Project management
  loadTemplate: (template: ProjectTemplate) => void;
  saveProject: () => void;
  loadProject: (files: Record<string, string>) => void;
}

const createFileItem = (path: string, content = ''): FileItem => ({
  path,
  name: path.split('/').pop() || path,
  content,
  language: getLanguageFromPath(path),
  isModified: false,
  lastModified: new Date(),
});

const getLanguageFromPath = (path: string): string => {
  const ext = path.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'ino':
    case 'cpp':
    case 'cc':
      return 'cpp';
    case 'h':
    case 'hpp':
      return 'cpp';
    case 'js':
      return 'javascript';
    case 'ts':
      return 'typescript';
    case 'py':
      return 'python';
    case 'json':
      return 'json';
    default:
      return 'plaintext';
  }
};

export const useCodeEditorStore = create<CodeEditorState>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
        files: {},
        activeFilePath: null,
        openTabs: [],
        fontSize: 14,
        wordWrap: true,
        showMinimap: true,
        theme: 'vs-dark',
        isCompiling: false,
        isUploading: false,
        compilationOutput: [],
        uploadProgress: 0,

        // File actions
        createFile: (path, content = '') =>
          set(
            (state) => ({
              files: {
                ...state.files,
                [path]: createFileItem(path, content),
              },
            }),
            false,
            'createFile'
          ),

        updateFile: (path, content) =>
          set(
            (state) => {
              const file = state.files[path];
              if (!file) return state;
              
              return {
                files: {
                  ...state.files,
                  [path]: {
                    ...file,
                    content,
                    isModified: content !== file.content,
                    lastModified: new Date(),
                  },
                },
              };
            },
            false,
            'updateFile'
          ),

        deleteFile: (path) =>
          set(
            (state) => {
              const { [path]: deleted, ...remainingFiles } = state.files;
              return {
                files: remainingFiles,
                openTabs: state.openTabs.filter(tab => tab !== path),
                activeFilePath: state.activeFilePath === path ? null : state.activeFilePath,
              };
            },
            false,
            'deleteFile'
          ),

        openFile: (path) =>
          set(
            (state) => ({
              openTabs: state.openTabs.includes(path) 
                ? state.openTabs 
                : [...state.openTabs, path],
              activeFilePath: path,
            }),
            false,
            'openFile'
          ),

        closeFile: (path) =>
          set(
            (state) => {
              const newTabs = state.openTabs.filter(tab => tab !== path);
              const newActiveFile = state.activeFilePath === path 
                ? newTabs[0] || null 
                : state.activeFilePath;
              
              return {
                openTabs: newTabs,
                activeFilePath: newActiveFile,
              };
            },
            false,
            'closeFile'
          ),

        setActiveFile: (path) =>
          set({ activeFilePath: path }, false, 'setActiveFile'),

        // Editor settings
        updateEditorSettings: (settings) =>
          set(settings, false, 'updateEditorSettings'),

        // Compilation and upload
        setCompiling: (compiling) =>
          set({ isCompiling: compiling }, false, 'setCompiling'),

        setUploading: (uploading, progress = 0) =>
          set({ 
            isUploading: uploading, 
            uploadProgress: progress 
          }, false, 'setUploading'),

        addCompilationOutput: (output) =>
          set(
            (state) => ({
              compilationOutput: [...state.compilationOutput, output],
            }),
            false,
            'addCompilationOutput'
          ),

        clearCompilationOutput: () =>
          set({ compilationOutput: [] }, false, 'clearCompilationOutput'),

        // Project management
        loadTemplate: (template) =>
          set(
            () => {
              const files: Record<string, FileItem> = {};
              Object.entries(template.files).forEach(([path, content]) => {
                files[path] = createFileItem(path, content);
              });
              
              const firstFile = Object.keys(files)[0];
              return {
                files,
                openTabs: firstFile ? [firstFile] : [],
                activeFilePath: firstFile || null,
                compilationOutput: [],
              };
            },
            false,
            'loadTemplate'
          ),

        saveProject: () => {
          // Implementation would save to local storage or backend
          console.log('Project saved');
        },

        loadProject: (projectFiles) =>
          set(
            () => {
              const files: Record<string, FileItem> = {};
              Object.entries(projectFiles).forEach(([path, content]) => {
                files[path] = createFileItem(path, content);
              });
              
              const firstFile = Object.keys(files)[0];
              return {
                files,
                openTabs: firstFile ? [firstFile] : [],
                activeFilePath: firstFile || null,
                compilationOutput: [],
              };
            },
            false,
            'loadProject'
          ),
      }),
      {
        name: 'esp32-code-editor-storage',
        partialize: (state) => ({
          fontSize: state.fontSize,
          wordWrap: state.wordWrap,
          showMinimap: state.showMinimap,
          theme: state.theme,
        }),
      }
    ),
    { name: 'CodeEditorStore' }
  )
);