import { randomBytes } from "node:crypto";
import { decrypt, deriveKey, encrypt } from "./crypto.js";

export const MIN_PASSWORD_LENGTH = 12;

export const hasVault = (db) => Boolean(db.prepare("SELECT 1 FROM vault").get());

export function createVault(db, password) {
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`Use at least ${MIN_PASSWORD_LENGTH} characters.`);
  }
  const salt = randomBytes(16);
  const dataKey = randomBytes(32);
  const wrappedKey = encrypt(dataKey, deriveKey(password, salt), "vault");

  db.prepare("INSERT INTO vault (id, salt, wrapped_key) VALUES (1, ?, ?)").run(salt, wrappedKey);
  return dataKey;
}

export function unlockVault(db, password) {
  const vault = db.prepare("SELECT salt, wrapped_key FROM vault WHERE id = 1").get();
  if (!vault) throw new Error("No vault found.");
  try {
    return decrypt(vault.wrapped_key, deriveKey(String(password), vault.salt), "vault");
  } catch {
    throw new Error("Wrong password.");
  }
}
