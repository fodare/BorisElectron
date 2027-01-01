import { ipcMain } from "electron";

export function handle(channel, action) {
  ipcMain.handle(channel, async (event, ...args) => {
    try {
      if (!event.senderFrame?.url.startsWith("file://")) throw new Error("Blocked.");
      return { ok: true, data: await action(...args) };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  });
}
