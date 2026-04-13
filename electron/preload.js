const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
    saveMissions: (missions) => ipcRenderer.invoke("save-missions", missions),
    loadMissions: () => ipcRenderer.invoke("load-missions"),
});