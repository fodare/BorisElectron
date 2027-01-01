import { existsSync, rmSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { migrations } from "./migrations.js";
import { unlockVault } from "./vault.js";

const TABLES = ["vault", "transactions", "wallets", "passwords", "notes"];

export function exportBackup(db, file) {
  if (existsSync(file)) rmSync(file);
  db.prepare("VACUUM INTO ?").run(file);
}

export function restoreBackup(db, file, password, safetyFile) {
  const source = new DatabaseSync(file, { readOnly: true });
  try {
    const { user_version: version } = source.prepare("PRAGMA user_version").get();
    const healthy = source.prepare("PRAGMA quick_check").get().quick_check === "ok";
    if (!healthy || version !== migrations.length) {
      throw new Error("This file is not a backup this version can read.");
    }
    unlockVault(source, password);
  } finally {
    source.close();
  }

  exportBackup(db, safetyFile);
  db.prepare("ATTACH DATABASE ? AS backup").run(file);
  try {
    db.exec("BEGIN");
    for (const table of TABLES) {
      db.exec(
        `DELETE FROM main.${table}; INSERT INTO main.${table} SELECT * FROM backup.${table};`,
      );
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  } finally {
    db.exec("DETACH DATABASE backup");
  }
}
