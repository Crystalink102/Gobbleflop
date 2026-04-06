import { contextBridge } from 'electron';

// Expose a typed API to the renderer process
contextBridge.exposeInMainWorld('electronAPI', {
  // Placeholder - will add IPC methods as we build features
  ping: () => 'pong',
});
