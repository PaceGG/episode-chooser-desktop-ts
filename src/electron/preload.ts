import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("electronAPI", {
  launchGame: (gamePath: string) => ipcRenderer.invoke("launch-game", gamePath),
  readGamesConfig: () => ipcRenderer.invoke("read-games-config"),
  saveGamesConfig: (config: any) =>
    ipcRenderer.invoke("save-games-config", config),

  openFolder: (path: string) => ipcRenderer.invoke("open-folder", path),
  getPlatform: () => process.platform,

  openDevTools: () => ipcRenderer.invoke("open-devtools"),
});
