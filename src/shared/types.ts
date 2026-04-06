// Shared types between main and renderer processes

export type ThemeMode = 'dark' | 'light' | 'system';
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type UnitSystem = 'metric' | 'imperial';

export interface ElectronAPI {
  ping: () => string;
}

// Extend the Window interface to include our API
declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
