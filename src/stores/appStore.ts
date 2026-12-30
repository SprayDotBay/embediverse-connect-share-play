import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

// Global app state types
export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  fontSize: 'sm' | 'md' | 'lg';
  autoSave: boolean;
  notifications: boolean;
  reduceMotion: boolean;
}

export interface AppState {
  // UI State
  isLoading: boolean;
  sidebarCollapsed: boolean;
  activeRoute: string;
  
  // Settings
  settings: AppSettings;
  
  // Error state
  error: string | null;
  
  // Actions
  setLoading: (loading: boolean) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setActiveRoute: (route: string) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useAppStore = create<AppState>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
        isLoading: false,
        sidebarCollapsed: false,
        activeRoute: '/',
        settings: {
          theme: 'dark',
          fontSize: 'md',
          autoSave: true,
          notifications: true,
          reduceMotion: false,
        },
        error: null,

        // Actions
        setLoading: (loading) => 
          set({ isLoading: loading }, false, 'setLoading'),
        
        setSidebarCollapsed: (collapsed) => 
          set({ sidebarCollapsed: collapsed }, false, 'setSidebarCollapsed'),
        
        setActiveRoute: (route) => 
          set({ activeRoute: route }, false, 'setActiveRoute'),
        
        updateSettings: (newSettings) => 
          set(
            (state) => ({
              settings: { ...state.settings, ...newSettings }
            }),
            false,
            'updateSettings'
          ),
        
        setError: (error) => 
          set({ error }, false, 'setError'),
        
        clearError: () => 
          set({ error: null }, false, 'clearError'),
      }),
      {
        name: 'esp32-iot-app-storage',
        partialize: (state) => ({ 
          settings: state.settings,
          sidebarCollapsed: state.sidebarCollapsed 
        }),
      }
    ),
    { name: 'AppStore' }
  )
);