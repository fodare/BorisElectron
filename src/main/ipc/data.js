import { app, BrowserWindow, dialog } from "electron";
import path from "node:path";
import { exportBackup, restoreBackup } from "../backup.js";
import { importOldData } from "../importOld.js";
import * as session from "../session.js";
import { handle } from "./handle.js";

async function choose(options) {
  const { canceled, filePaths } = await dialog.showOpenDialog(options);
  if (canceled) throw new Error("Cancelled.");
  return filePaths[0];
}

export function registerDataHandlers(db) {
  handle("data:export", async () => {
    session.getKey();
    const date = new Date().toISOString().slice(0, 10);
    const { canceled, filePath } = await dialog.showSaveDialog({
      defaultPath: `boris-backup-${date}.db`,
    });
    if (canceled) throw new Error("Cancelled.");
    if (filePath.startsWith(app.getPath("userData") + path.sep)) {
      throw new Error("Save the backup outside the app data folder.");
    }
    exportBackup(db, filePath);
    return "Backup saved.";
  });

  handle("data:restore", async (password) => {
    session.getKey();
    const file = await choose({ properties: ["openFile"] });
    const safety = path.join(app.getPath("userData"), `before-restore-${Date.now()}.db`);
    restoreBackup(db, file, String(password), safety);
    session.lock();

    BrowserWindow.getAllWindows().forEach((window) => window.webContents.send("auth:locked"));
    return "Restored.";
  });

  handle("data:import", async (oldPassword) => {
    session.getKey();
    const folder = await choose({
      title: "Choose the folder that contains password.enc",
      properties: ["openDirectory", "showHiddenFiles"],
    });
    return `Imported ${importOldData(db, session.getKey(), folder, String(oldPassword))}.`;
  });
}
