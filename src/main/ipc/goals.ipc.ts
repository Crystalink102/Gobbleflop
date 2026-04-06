import { ipcMain } from 'electron';
import { IPC } from '../../shared/ipc-channels';
import * as goalsRepo from '../database/repositories/goals.repo';

export function registerGoalsIpc(): void {
  ipcMain.handle(IPC.GOALS_GET_ALL, () => goalsRepo.getActiveGoals());
  ipcMain.handle(IPC.GOALS_GET, (_, type: string) => goalsRepo.getGoalByType(type));
  ipcMain.handle(IPC.GOALS_SET, (_, { type, value }) => goalsRepo.setGoal(type, value));
  ipcMain.handle(IPC.GOALS_DELETE, (_, type: string) => goalsRepo.deleteGoal(type));
}
