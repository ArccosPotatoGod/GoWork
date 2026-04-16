const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
    saveMissions: (missions) => ipcRenderer.invoke("save-missions", missions),
    loadMissions: () => ipcRenderer.invoke("load-missions"),
    // 窗口控制
    minimize: () => ipcRenderer.send("window-minimize"),
    maximize: () => ipcRenderer.send("window-maximize"),
    close: () => ipcRenderer.send("window-close"),
    quitApp: () => ipcRenderer.send("quit-app"),
    isMaximized: () => ipcRenderer.invoke("window-is-maximized"),
    // 主题
    getThemes: () => ipcRenderer.invoke("get-themes"),
    loadTheme: (filename) => ipcRenderer.invoke("load-theme", filename),
    saveTheme: (filename, content) => ipcRenderer.invoke("save-theme", filename, content),
    deleteTheme: (filename) => ipcRenderer.invoke("delete-theme", filename),
    // 获取版本号
    getVersion: () => ipcRenderer.invoke("get-version"),
    // 任务类别
    saveCategories: (categories) => ipcRenderer.invoke("save-categories", categories),
    loadCategories: () => ipcRenderer.invoke("load-categories"),
    // 应用配置
    saveConfig: (config) => ipcRenderer.invoke("save-config", config),
    loadConfig: () => ipcRenderer.invoke("load-config"),
    // Ideas
    saveIdeas: (ideas) => ipcRenderer.invoke("save-ideas", ideas),
    loadIdeas: () => ipcRenderer.invoke("load-ideas"),
    // Reminders
    onReminder: (callback) => ipcRenderer.on("reminder-due", (_e, m) => callback(m)),
    removeReminderListener: () => ipcRenderer.removeAllListeners("reminder-due"),
    // Quick-add trigger from floating ball
    onQuickAddRequest: (callback) => ipcRenderer.on("open-quick-add-idea", () => callback()),
    removeQuickAddListener: () => ipcRenderer.removeAllListeners("open-quick-add-idea"),
});
