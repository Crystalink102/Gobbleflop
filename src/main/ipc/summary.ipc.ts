import { ipcMain } from 'electron';
import { IPC } from '../../shared/ipc-channels';
import { getDailySummary, getSummaryRange } from '../database/repositories/daily-summary.repo';

export function registerSummaryIpc(): void {
  ipcMain.handle(IPC.SUMMARY_GET, (_, date: string) => getDailySummary(date));
  ipcMain.handle(IPC.SUMMARY_RANGE, (_, { start, end }) => getSummaryRange(start, end));
}
