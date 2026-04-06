import { app, BrowserWindow } from 'electron';
import path from 'path';
import { initDb, closeDb } from './database/connection';
import { registerProfileIpc } from './ipc/profile.ipc';
import { registerFoodIpc } from './ipc/food.ipc';
import { registerFoodLogIpc } from './ipc/food-log.ipc';
import { registerWeightIpc } from './ipc/weight.ipc';
import { registerExerciseIpc } from './ipc/exercise.ipc';
import { registerGoalsIpc } from './ipc/goals.ipc';
import { registerSummaryIpc } from './ipc/summary.ipc';
import { registerFoodApiIpc } from './ipc/food-api.ipc';

// Handle creating/removing shortcuts on Windows when installing/uninstalling
if (require('electron-squirrel-startup')) app.quit();

const createWindow = () => {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    title: 'Gobbleflop',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(
      path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`)
    );
  }
};

app.on('ready', () => {
  // Initialize database and IPC before creating window
  initDb();
  registerProfileIpc();
  registerFoodIpc();
  registerFoodLogIpc();
  registerWeightIpc();
  registerExerciseIpc();
  registerGoalsIpc();
  registerSummaryIpc();
  registerFoodApiIpc();
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', () => closeDb());

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

declare const MAIN_WINDOW_VITE_DEV_SERVER_URL: string | undefined;
declare const MAIN_WINDOW_VITE_NAME: string;
