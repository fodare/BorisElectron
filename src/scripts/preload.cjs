const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("boris", {
  version: () => ipcRenderer.invoke("app:version"),
  paths: () => ipcRenderer.invoke("app:paths"),
  status: () => ipcRenderer.invoke("auth:status"),
  createVault: (password) => ipcRenderer.invoke("auth:create", password),
  unlock: (password) => ipcRenderer.invoke("auth:unlock", password),
  lock: () => ipcRenderer.invoke("auth:lock"),
  onLocked: (callback) => ipcRenderer.on("auth:locked", () => callback()),
  data: {
    export: () => ipcRenderer.invoke("data:export"),
    restore: (password) => ipcRenderer.invoke("data:restore", password),
    import: (oldPassword) => ipcRenderer.invoke("data:import", oldPassword),
  },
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
    create: (name, target) => ipcRenderer.invoke("wallets:create", name, target),
    setTarget: (id, target) => ipcRenderer.invoke("wallets:target", id, target),
    move: (action, id, amount) => ipcRenderer.invoke("wallets:move", action, id, amount),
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
