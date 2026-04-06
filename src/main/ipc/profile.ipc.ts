import { ipcMain } from 'electron';
import { IPC } from '../../shared/ipc-channels';
import { getProfile, updateProfile } from '../database/repositories/profile.repo';

export function registerProfileIpc(): void {
  ipcMain.handle(IPC.PROFILE_GET, () => getProfile());
  ipcMain.handle(IPC.PROFILE_UPDATE, (_, data) => updateProfile(data));
}
