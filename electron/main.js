const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");

const createWindow = () => {
    const win = new BrowserWindow({
        width: 1280,
        height: 800,
        minWidth: 1024,
        minHeight: 700
    });

    win.loadURL("http://localhost:5173");
};

const getMissionsFilePath = () => {
    const userDataPath = app.getPath("userData");
    return path.join(userDataPath, "missions.json");
};

app.whenReady().then(() => {
    createWindow();

    // 保存任务列表到用户数据目录
    ipcMain.handle("save-missions", async (event, missions) => {
        try {
            const filePath = getMissionsFilePath();
            fs.writeFileSync(filePath, JSON.stringify(missions, null, 2), "utf-8");
            return { success: true };
        } catch (error) {
            console.error("Failed to save missions:", error);
            return { success: false, error: error.message };
        }
    });

    // 从用户数据目录加载任务列表
    ipcMain.handle("load-missions", async () => {
        try {
            const filePath = getMissionsFilePath();
            if (fs.existsSync(filePath)) {
                const data = fs.readFileSync(filePath, "utf-8");
                return { success: true, data: JSON.parse(data) };
            }
            return { success: true, data: [] };
        } catch (error) {
            console.error("Failed to load missions:", error);
            return { success: false, error: error.message, data: [] };
        }
    });
});