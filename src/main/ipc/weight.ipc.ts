import { ipcMain } from 'electron';
import { IPC } from '../../shared/ipc-channels';
import * as weightRepo from '../database/repositories/weight.repo';

export function registerWeightIpc(): void {
  ipcMain.handle(IPC.WEIGHT_GET, (_, limit?: number) => weightRepo.getWeightLog(limit));
  ipcMain.handle(IPC.WEIGHT_RANGE, (_, { start, end }) => weightRepo.getWeightByDateRange(start, end));
  ipcMain.handle(IPC.WEIGHT_LATEST, () => weightRepo.getLatestWeight());
  ipcMain.handle(IPC.WEIGHT_ADD, (_, { date, weight_kg, notes }) => weightRepo.addWeight(date, weight_kg, notes));
  ipcMain.handle(IPC.WEIGHT_DELETE, (_, id: number) => weightRepo.deleteWeight(id));
}
