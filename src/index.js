import { app, BrowserWindow, dialog } from "electron";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { mkdirSync } from "node:fs";
import { openDatabase } from "./main/database.js";
import { registerAuthHandlers } from "./main/ipc/auth.js";
import { registerDataHandlers } from "./main/ipc/data.js";
import { registerNoteHandlers } from "./main/ipc/notes.js";
import { registerTransactionHandlers } from "./main/ipc/transactions.js";
import { registerWalletHandlers } from "./main/ipc/wallets.js";
import { registerPasswordHandlers } from "./main/ipc/passwords.js";
import { startAutoLock } from "./main/autolock.js";
import { handle } from "./main/ipc/handle.js";

const DEFAULTAPPWIDTH = 800;
const DEFAULTAPPHEIGHT = 600;
const MINIMUMAPPWIDTH = 600;
const MINIMUMAPPHEIGHT = 300;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

if (!app.isPackaged) {
  app.setPath("userData", path.join(app.getPath("appData"), "boris-dev"));
}
let db;
const iconPath = path.join(__dirname, "..", "assets", "icon.png");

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
      icon: iconPath,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  mainWindow.webContents.on("will-navigate", (event) => event.preventDefault());
  mainWindow.loadFile(path.join(__dirname, "index.html"));
  app.isPackaged ? null : mainWindow.webContents.openDevTools();
};

app.whenReady().then(() => {
  const start = () => {
    try {
      const folder = app.getPath("userData");
      mkdirSync(folder, { recursive: true });
      const file = path.join(folder, "boris.db");
      db = openDatabase(file);
      if (!app.isPackaged) console.log("Database file is located at:", file);
    } catch (error) {
      dialog.showErrorBox("Boris cannot open its data", error.message);
      app.quit();
      return;
    }
    registerAuthHandlers(db);
    registerNoteHandlers(db);
    handle("app:version", () => app.getVersion());
    handle("app:paths", () => {
      const folder = app.getPath("userData");
      return { folder, database: path.join(folder, "boris.db") };
    });
    registerDataHandlers(db);
    registerTransactionHandlers(db);
    registerWalletHandlers(db);
    registerPasswordHandlers(db);
    startAutoLock();

    if (!app.isPackaged) app.dock?.setIcon(iconPath);
    createWindow();

    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
      }
    });
  };

  if (app.requestSingleInstanceLock()) {
    app.on("second-instance", () => BrowserWindow.getAllWindows()[0]?.focus());
    app.on("will-quit", () => db?.close());
    app.whenReady().then(start);
  } else {
    app.quit();
  }
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
