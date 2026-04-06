// Shared types between main and renderer processes

export type ThemeMode = 'dark' | 'light' | 'system';
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export type UnitSystem = 'metric' | 'imperial';

// Extend the Window interface for the IPC bridge
declare global {
  interface Window {
    electronAPI: typeof import('../main/preload').api;
  }
}
