import { ipcMain } from "electron";

// Every request goes through here: same checks, same reply shape.
export function handle(channel, action) {
  ipcMain.handle(channel, (event, ...args) => {
    try {
      if (!event.senderFrame?.url.startsWith("file://")) throw new Error("Blocked.");
      return { ok: true, data: action(...args) };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  });
}
