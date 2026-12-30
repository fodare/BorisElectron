import * as session from "../session.js";
import { createVault, hasVault, unlockVault } from "../vault.js";
import { handle } from "./handle.js";

export function registerAuthHandlers(db) {
  handle("auth:status", () => {
    if (session.isUnlocked()) return "unlocked";
    return hasVault(db) ? "login" : "setup";
  });
  handle("auth:create", (password) => session.unlock(createVault(db, password)));
  handle("auth:unlock", (password) => session.unlock(unlockVault(db, password)));
  handle("auth:lock", () => session.lock());
}
