import { ipcMain } from 'electron';
import { IPC } from '../../shared/ipc-channels';
import * as foodRepo from '../database/repositories/food.repo';

export function registerFoodIpc(): void {
  ipcMain.handle(IPC.FOOD_SEARCH, (_, query: string) => foodRepo.searchFoods(query));
  ipcMain.handle(IPC.FOOD_FAVORITES, () => foodRepo.getFavorites());
  ipcMain.handle(IPC.FOOD_RECENT, () => foodRepo.getRecentFoods());
  ipcMain.handle(IPC.FOOD_CREATE, (_, food) => foodRepo.createFood(food));
  ipcMain.handle(IPC.FOOD_UPDATE, (_, { id, data }) => foodRepo.updateFood(id, data));
  ipcMain.handle(IPC.FOOD_TOGGLE_FAV, (_, id: number) => foodRepo.toggleFavorite(id));
  ipcMain.handle(IPC.FOOD_DELETE, (_, id: number) => foodRepo.deleteFood(id));
}
