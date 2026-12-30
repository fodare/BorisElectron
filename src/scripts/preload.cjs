const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("boris", {
  status: () => ipcRenderer.invoke("auth:status"),
  createVault: (password) => ipcRenderer.invoke("auth:create", password),
  unlock: (password) => ipcRenderer.invoke("auth:unlock", password),
  lock: () => ipcRenderer.invoke("auth:lock"),
});
