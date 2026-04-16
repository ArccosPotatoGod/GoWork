const { app, BrowserWindow, ipcMain, Tray, Menu, Notification, nativeImage } = require("electron");
const path = require("path");
const fs = require("fs");

let win = null;
let tray = null;
let reminderInterval = null;

const createWindow = () => {
    if (win && !win.isDestroyed()) {
        win.show();
        win.focus();
        return;
    }
    win = new BrowserWindow({
        width: 1280,
        height: 800,
        minWidth: 1024,
        minHeight: 700,
        frame: false,
        backgroundColor: "#ffffff",
        titleBarStyle: "hidden",
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            contextIsolation: true,
            sandbox: true,
        },
    });

    // Load the app
    const isDev = process.env.NODE_ENV !== "production" && !app.isPackaged;
    if (isDev) {
        win.loadURL("http://localhost:5173");
        win.webContents.openDevTools();
    } else {
        win.loadFile(path.join(__dirname, "../dist/index.html"));
    }
};

const getMissionsFilePath = () => {
    const userDataPath = app.getPath("userData");
    return path.join(userDataPath, "missions.json");
};

const getCategoriesFilePath = () => {
    const userDataPath = app.getPath("userData");
    return path.join(userDataPath, "categories.json");
};

const getConfigFilePath = () => {
    const userDataPath = app.getPath("userData");
    return path.join(userDataPath, "config.json");
};

const getThemesDir = () => {
    if (app.isPackaged) {
        return path.join(app.getPath("userData"), "themes");
    }
    return path.join(__dirname, "themes");
};

const getUserThemesDir = () => {
    const userDir = app.getPath("userData");
    const themesDir = path.join(userDir, "themes");
    if (!fs.existsSync(themesDir)) {
        fs.mkdirSync(themesDir, { recursive: true });
    }
    return themesDir;
};

const ensureUserThemes = () => {
    if (!app.isPackaged) return;
    const themesDir = getThemesDir();
    if (!fs.existsSync(themesDir)) {
        fs.mkdirSync(themesDir, { recursive: true });
    }
    // 内置主题列表
    const bundledThemes = ["default.css", "dark.css"];
    bundledThemes.forEach((filename) => {
        const src = path.join(__dirname, "themes", filename);
        const dest = path.join(themesDir, filename);
        if (!fs.existsSync(dest) && fs.existsSync(src)) {
            fs.copyFileSync(src, dest);
        }
    });
};

const getIdeasFilePath = () => {
    return path.join(app.getPath("userData"), "ideas.json");
};

const createTray = () => {
    // Try to load icon file first; otherwise create a 16x16 programmatic icon
    const iconPath = path.join(__dirname, "icon.png");
    let trayIcon;
    if (fs.existsSync(iconPath)) {
        trayIcon = nativeImage.createFromPath(iconPath);
    } else {
        // Create a simple 16x16 purple gradient icon as data URL
        // This works cross-platform without needing an external file
        trayIcon = nativeImage.createFromDataURL(
            "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAABHNCSVQICAgIfAhkiAAAAAlwSFlzAAAAdgAAAHYBTnsmCAAAABl0RVh0U29mdHdhcmUAd3d3Lmlua3NjYXBlLm9yZ5vuPBoAAADXSURBVDiNpZMxDsIwDEV/ki7oHOCEDTgAN2BiduAy3IITMGAEGjSCE0hDxzCQxhEKG8dVpBIxIn7Jln/5f7xEVQNYA7PWr1NVPQdWRB4+gfe6oZ8dXwIrAETeiFwD76o6Az5FxPXl8l0C7wO4EJHfqvodWBARAdD0F4HvuwDuiMh7M+ZGVX+o6jsAFnEJjETkXkQ+A9fA0K8BEXlV1VcAFhFxCdwAhUeYiMjS9kVE2kRkwC3wCJQWcQ5Mi8hT1Y9EpA0cikjpO/gC/o5a/AFvG0z8T3pCmgAAAABJRU5ErkJggg=="
        );
    }

    tray = new Tray(trayIcon);

    const contextMenu = Menu.buildFromTemplate([
        { label: "Show", click: () => { if (win) { win.show(); win.focus(); } } },
        { label: "Hide", click: () => { if (win) win.hide(); } },
        { type: "separator" },
        { label: "Quit", click: () => { app.quit(); } },
    ]);

    tray.setToolTip("GoWork");
    tray.setContextMenu(contextMenu);

    tray.on("double-click", () => {
        if (win) { win.show(); win.focus(); }
    });

    tray.on("click", () => {
        if (win) { win.show(); win.focus(); }
    });
};

const checkReminders = () => {
    try {
        const filePath = getMissionsFilePath();
        if (!fs.existsSync(filePath)) return;

        const data = fs.readFileSync(filePath, "utf-8");
        const missions = JSON.parse(data);
        const now = new Date();

        let changed = false;

        for (const mission of missions) {
            if (mission.type !== "shortterm") continue;
            if (mission.completed) continue;

            const tp = mission.timeProps;
            if (!tp.reminderMinutes) continue;

            const dueDate = new Date(tp.dueDate);
            const reminderTime = new Date(dueDate.getTime() - tp.reminderMinutes * 60 * 1000);

            // Check if reminder time has passed but due date hasn't
            if (now >= reminderTime && now < dueDate) {
                const lastNotified = mission.lastNotifiedAt ? new Date(mission.lastNotifiedAt) : null;

                if (!lastNotified || (now - lastNotified) > 60000) {
                    if (Notification.isSupported()) {
                        const notification = new Notification({
                            title: mission.title,
                            body: `Due at ${dueDate.toLocaleTimeString()}`,
                        });
                        notification.show();
                    }

                    mission.lastNotifiedAt = now.toISOString();
                    changed = true;
                }
            }
        }

        if (changed) {
            fs.writeFileSync(filePath, JSON.stringify(missions, null, 2), "utf-8");
        }
    } catch (error) {
        console.error("Error checking reminders:", error);
    }
};

app.whenReady().then(() => {
    createWindow();
    createTray();
    ensureUserThemes();

    // Start reminder polling every minute
    reminderInterval = setInterval(checkReminders, 60000);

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

    // 窗口控制
    ipcMain.on("window-minimize", () => {
        if (win) {
            win.hide();
        }
    });

    ipcMain.on("window-maximize", () => {
        if (win) {
            if (win.isMaximized()) {
                win.unmaximize();
            } else {
                win.maximize();
            }
        }
    });

    ipcMain.on("window-close", () => {
        if (win) win.hide();
    });

    ipcMain.on("quit-app", () => {
        if (tray) { tray.destroy(); tray = null; }
        if (win) { win.destroy(); win = null; }
        app.quit();
    });

    ipcMain.handle("window-is-maximized", () => {
        return win ? win.isMaximized() : false;
    });

    // 获取主题列表
    ipcMain.handle("get-themes", async () => {
        try {
            const themesDir = getThemesDir();
            const files = fs.readdirSync(themesDir);
            const themes = files
                .filter((f) => f.endsWith(".css"))
                .map((f) => ({
                    filename: f,
                    name: f.replace(".css", ""),
                }));
            return { success: true, data: themes };
        } catch (error) {
            console.error("Failed to load themes:", error);
            return { success: false, error: error.message, data: [] };
        }
    });

    // 加载指定主题文件内容
    ipcMain.handle("load-theme", async (_event, filename) => {
        try {
            const themesDir = getThemesDir();
            const filePath = path.join(themesDir, filename);
            if (!filePath.startsWith(themesDir)) {
                return { success: false, error: "Invalid path" };
            }
            const content = fs.readFileSync(filePath, "utf-8");
            return { success: true, data: content };
        } catch (error) {
            console.error("Failed to load theme:", error);
            return { success: false, error: error.message };
        }
    });

    // 保存主题文件到用户目录
    ipcMain.handle("save-theme", async (_event, filename, content) => {
        try {
            const themesDir = getUserThemesDir();
            const filePath = path.join(themesDir, filename);
            if (!filePath.startsWith(themesDir)) {
                return { success: false, error: "Invalid path" };
            }
            fs.writeFileSync(filePath, content, "utf-8");
            return { success: true };
        } catch (error) {
            console.error("Failed to save theme:", error);
            return { success: false, error: error.message };
        }
    });

    // 删除用户主题文件
    ipcMain.handle("delete-theme", async (_event, filename) => {
        try {
            const themesDir = getUserThemesDir();
            // 防止删除内置主题
            const bundledThemes = ["default.css", "dark.css"];
            if (bundledThemes.includes(filename)) {
                return { success: false, error: "Cannot delete built-in theme" };
            }
            const filePath = path.join(themesDir, filename);
            if (!filePath.startsWith(themesDir)) {
                return { success: false, error: "Invalid path" };
            }
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
            return { success: true };
        } catch (error) {
            console.error("Failed to delete theme:", error);
            return { success: false, error: error.message };
        }
    });

    ipcMain.handle("get-version", () => {
        return app.getVersion();
    });

    // 保存任务类别列表
    ipcMain.handle("save-categories", async (_event, categories) => {
        try {
            const filePath = getCategoriesFilePath();
            fs.writeFileSync(filePath, JSON.stringify(categories, null, 2), "utf-8");
            return { success: true };
        } catch (error) {
            console.error("Failed to save categories:", error);
            return { success: false, error: error.message };
        }
    });

    // 加载任务类别列表
    ipcMain.handle("load-categories", async () => {
        try {
            const filePath = getCategoriesFilePath();
            if (fs.existsSync(filePath)) {
                const data = fs.readFileSync(filePath, "utf-8");
                return { success: true, data: JSON.parse(data) };
            }
            return { success: true, data: [] };
        } catch (error) {
            console.error("Failed to load categories:", error);
            return { success: false, error: error.message, data: [] };
        }
    });

    // 保存应用配置
    ipcMain.handle("save-config", async (_event, config) => {
        try {
            const filePath = getConfigFilePath();
            fs.writeFileSync(filePath, JSON.stringify(config, null, 2), "utf-8");
            return { success: true };
        } catch (error) {
            console.error("Failed to save config:", error);
            return { success: false, error: error.message };
        }
    });

    // 加载应用配置
    ipcMain.handle("load-config", async () => {
        try {
            const filePath = getConfigFilePath();
            if (fs.existsSync(filePath)) {
                const data = fs.readFileSync(filePath, "utf-8");
                return { success: true, data: JSON.parse(data) };
            }
            return { success: true, data: null };
        } catch (error) {
            console.error("Failed to load config:", error);
            return { success: false, error: error.message, data: null };
        }
    });

    // 保存想法列表
    ipcMain.handle("save-ideas", async (event, ideas) => {
        try {
            const filePath = getIdeasFilePath();
            fs.writeFileSync(filePath, JSON.stringify(ideas, null, 2), "utf-8");
            return { success: true };
        } catch (error) {
            console.error("Failed to save ideas:", error);
            return { success: false, error: error.message };
        }
    });

    // 加载想法列表
    ipcMain.handle("load-ideas", async () => {
        try {
            const filePath = getIdeasFilePath();
            if (fs.existsSync(filePath)) {
                const data = fs.readFileSync(filePath, "utf-8");
                return { success: true, data: JSON.parse(data) };
            }
            return { success: true, data: [] };
        } catch (error) {
            console.error("Failed to load ideas:", error);
            return { success: false, error: error.message, data: [] };
        }
    });

});

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
        app.quit();
    }
});

app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});

app.on("will-quit", () => {
    if (reminderInterval) clearInterval(reminderInterval);
    if (tray) { tray.destroy(); tray = null; }
});
