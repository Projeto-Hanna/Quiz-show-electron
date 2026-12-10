import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electron', {
  exitApp: () => ipcRenderer.send('app:exit'),
  openExternal: (url: string) => ipcRenderer.send('app:open-external', url),
  saveJsonFile: (
    content: string,
    defaultFileName?: string,
  ): Promise<{ canceled: boolean; fileName?: string }> =>
    ipcRenderer.invoke('file:save-json', content, defaultFileName),
});
