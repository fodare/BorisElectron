const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("boris", {
  status: () => ipcRenderer.invoke("auth:status"),
  createVault: (password) => ipcRenderer.invoke("auth:create", password),
  unlock: (password) => ipcRenderer.invoke("auth:unlock", password),
  lock: () => ipcRenderer.invoke("auth:lock"),
  onLocked: (callback) => ipcRenderer.on("auth:locked", () => callback()),
  notes: {
    list: () => ipcRenderer.invoke("notes:list"),
    create: (note) => ipcRenderer.invoke("notes:create", note),
    update: (id, note) => ipcRenderer.invoke("notes:update", id, note),
    remove: (id) => ipcRenderer.invoke("notes:delete", id),
  },
  transactions: {
    list: () => ipcRenderer.invoke("tx:list"),
    save: (id, data) => ipcRenderer.invoke("tx:save", id, data),
    remove: (id) => ipcRenderer.invoke("tx:delete", id),
  },
  wallets: {
    summary: () => ipcRenderer.invoke("wallets:summary"),
    create: (name) => ipcRenderer.invoke("wallets:create", name),
    move: (id, cents) => ipcRenderer.invoke("wallets:move", id, cents),
    remove: (id) => ipcRenderer.invoke("wallets:delete", id),
  },
  passwords: {
    list: () => ipcRenderer.invoke("pw:list"),
    save: (id, data) => ipcRenderer.invoke("pw:save", id, data),
    remove: (id) => ipcRenderer.invoke("pw:delete", id),
    generate: () => ipcRenderer.invoke("pw:generate"),
    copy: (id) => ipcRenderer.invoke("pw:copy", id),
  },
});
