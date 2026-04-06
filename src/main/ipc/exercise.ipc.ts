import { ipcMain } from 'electron';
import { IPC } from '../../shared/ipc-channels';
import * as exerciseRepo from '../database/repositories/exercise.repo';

export function registerExerciseIpc(): void {
  ipcMain.handle(IPC.EXERCISE_GET, (_, date: string) => exerciseRepo.getExerciseByDate(date));
  ipcMain.handle(IPC.EXERCISE_RANGE, (_, { start, end }) => exerciseRepo.getExerciseByDateRange(start, end));
  ipcMain.handle(IPC.EXERCISE_ADD, (_, entry) => exerciseRepo.addExercise(entry));
  ipcMain.handle(IPC.EXERCISE_DELETE, (_, id: number) => exerciseRepo.deleteExercise(id));
}
