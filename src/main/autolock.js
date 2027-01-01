import { BrowserWindow, powerMonitor } from "electron";
import * as session from "./session.js";

const IDLE_SECONDS = 5 * 60;

function lockNow() {
  if (!session.isUnlocked()) return;
  session.lock();
  BrowserWindow.getAllWindows().forEach((window) => window.webContents.send("auth:locked"));
}

export function startAutoLock() {
  powerMonitor.on("suspend", lockNow);
  powerMonitor.on("lock-screen", lockNow);
  setInterval(() => {
    if (powerMonitor.getSystemIdleTime() >= IDLE_SECONDS) lockNow();
  }, 10_000);
}
