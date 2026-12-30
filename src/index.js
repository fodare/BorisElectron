import { app, BrowserWindow } from "electron";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULTAPPWIDTH = 800;
const DEFAULTAPPHEIGHT = 600;
const MINIMUMAPPWIDTH = 600;
const MINIMUMAPPHEIGHT = 300;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const createWindow = () => {
  const preloadPath = path.join(__dirname, "scripts", "preload.cjs");
  const mainWindow = new BrowserWindow({
    width: DEFAULTAPPWIDTH,
    height: DEFAULTAPPHEIGHT,
    minWidth: MINIMUMAPPWIDTH,
    minHeight: MINIMUMAPPHEIGHT,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  mainWindow.webContents.on("will-navigate", (event) => event.preventDefault());
  mainWindow.loadFile(path.join(__dirname, "index.html"));
  app.isPackaged ? null : mainWindow.webContents.openDevTools();
};

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
