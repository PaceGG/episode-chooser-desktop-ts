import { app, BrowserWindow, ipcMain, shell } from "electron";
import path from "path";
import fs from "fs";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

let mainWindow: BrowserWindow | null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, "preload.js"),
    },
    icon: path.join(__dirname, "../public/electron.ico"),
    frame: true,
    titleBarStyle: "hiddenInset", // Современный вид на Mac
  });

  // Dev режим
  if (process.env.NODE_ENV === "development") {
    mainWindow.loadURL("http://localhost:3000");
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, "../dist-react/index.html"));
  }

  // Открываем внешние ссылки в браузере
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });
}

// IPC обработчики для лаунчера
ipcMain.handle("launch-game", async (_, gamePath: string) => {
  try {
    if (!fs.existsSync(gamePath)) {
      throw new Error(`Файл не найден: ${gamePath}`);
    }

    const { stdout, stderr } = await execAsync(`"${gamePath}"`);
    return { success: true, stdout, stderr };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle("read-games-config", async () => {
  const configPath = path.join(app.getPath("userData"), "games.json");

  if (fs.existsSync(configPath)) {
    return JSON.parse(fs.readFileSync(configPath, "utf-8"));
  }

  // Возвращаем конфиг по умолчанию
  return {
    games: [],
    settings: {
      theme: "dark",
      autoUpdate: true,
    },
  };
});

ipcMain.handle("save-games-config", async (_, config: any) => {
  const configPath = path.join(app.getPath("userData"), "games.json");
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
  return true;
});

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (mainWindow === null) createWindow();
});
