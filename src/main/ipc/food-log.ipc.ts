import { ipcMain } from 'electron';
import { IPC } from '../../shared/ipc-channels';
import * as logRepo from '../database/repositories/food-log.repo';

export function registerFoodLogIpc(): void {
  ipcMain.handle(IPC.FOOD_LOG_GET, (_, date: string) => logRepo.getFoodLogByDate(date));
  ipcMain.handle(IPC.FOOD_LOG_ADD, (_, entry) => logRepo.addFoodLogEntry(entry));
  ipcMain.handle(IPC.FOOD_LOG_UPDATE, (_, { id, data }) => logRepo.updateFoodLogEntry(id, data));
  ipcMain.handle(IPC.FOOD_LOG_DELETE, (_, id: number) => logRepo.deleteFoodLogEntry(id));
  ipcMain.handle(IPC.FOOD_LOG_TOTALS, (_, date: string) => logRepo.getDailyTotals(date));
  ipcMain.handle(IPC.FOOD_LOG_ALL, () => logRepo.getAllFoodLogs());
}
