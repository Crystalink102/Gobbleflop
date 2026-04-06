import { contextBridge, ipcRenderer } from 'electron';
import { IPC } from '../shared/ipc-channels';

export const api = {
  // Profile
  getProfile: () => ipcRenderer.invoke(IPC.PROFILE_GET),
  updateProfile: (data: any) => ipcRenderer.invoke(IPC.PROFILE_UPDATE, data),

  // Foods
  searchFoods: (query: string) => ipcRenderer.invoke(IPC.FOOD_SEARCH, query),
  getFavorites: () => ipcRenderer.invoke(IPC.FOOD_FAVORITES),
  getRecentFoods: () => ipcRenderer.invoke(IPC.FOOD_RECENT),
  createFood: (food: any) => ipcRenderer.invoke(IPC.FOOD_CREATE, food),
  updateFood: (id: number, data: any) => ipcRenderer.invoke(IPC.FOOD_UPDATE, { id, data }),
  toggleFavorite: (id: number) => ipcRenderer.invoke(IPC.FOOD_TOGGLE_FAV, id),
  deleteFood: (id: number) => ipcRenderer.invoke(IPC.FOOD_DELETE, id),

  // Food Log
  getFoodLog: (date: string) => ipcRenderer.invoke(IPC.FOOD_LOG_GET, date),
  addFoodLogEntry: (entry: any) => ipcRenderer.invoke(IPC.FOOD_LOG_ADD, entry),
  updateFoodLogEntry: (id: number, data: any) => ipcRenderer.invoke(IPC.FOOD_LOG_UPDATE, { id, data }),
  deleteFoodLogEntry: (id: number) => ipcRenderer.invoke(IPC.FOOD_LOG_DELETE, id),
  getDailyTotals: (date: string) => ipcRenderer.invoke(IPC.FOOD_LOG_TOTALS, date),
  getAllFoodLogs: () => ipcRenderer.invoke(IPC.FOOD_LOG_ALL),

  // Weight
  getWeightLog: (limit?: number) => ipcRenderer.invoke(IPC.WEIGHT_GET, limit),
  getWeightRange: (start: string, end: string) => ipcRenderer.invoke(IPC.WEIGHT_RANGE, { start, end }),
  getLatestWeight: () => ipcRenderer.invoke(IPC.WEIGHT_LATEST),
  addWeight: (date: string, weight_kg: number, notes?: string) => ipcRenderer.invoke(IPC.WEIGHT_ADD, { date, weight_kg, notes }),
  deleteWeight: (id: number) => ipcRenderer.invoke(IPC.WEIGHT_DELETE, id),

  // Exercise
  getExerciseByDate: (date: string) => ipcRenderer.invoke(IPC.EXERCISE_GET, date),
  getExerciseRange: (start: string, end: string) => ipcRenderer.invoke(IPC.EXERCISE_RANGE, { start, end }),
  addExercise: (entry: any) => ipcRenderer.invoke(IPC.EXERCISE_ADD, entry),
  deleteExercise: (id: number) => ipcRenderer.invoke(IPC.EXERCISE_DELETE, id),

  // Goals
  getActiveGoals: () => ipcRenderer.invoke(IPC.GOALS_GET_ALL),
  getGoal: (type: string) => ipcRenderer.invoke(IPC.GOALS_GET, type),
  setGoal: (type: string, value: number) => ipcRenderer.invoke(IPC.GOALS_SET, { type, value }),
  deleteGoal: (type: string) => ipcRenderer.invoke(IPC.GOALS_DELETE, type),

  // Daily Summary
  getDailySummary: (date: string) => ipcRenderer.invoke(IPC.SUMMARY_GET, date),
  getSummaryRange: (start: string, end: string) => ipcRenderer.invoke(IPC.SUMMARY_RANGE, { start, end }),

  // Food API (USDA)
  searchFoodApi: (query: string) => ipcRenderer.invoke(IPC.FOOD_API_SEARCH, query),
};

contextBridge.exposeInMainWorld('electronAPI', api);
