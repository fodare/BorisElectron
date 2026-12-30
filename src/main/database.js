import { DatabaseSync } from "node:sqlite";
import { migrations } from "./migrations.js";

const getVersion = (db) => db.prepare("PRAGMA user_version").get().user_version;

export function migrate(db, file, steps = migrations) {
  const current = getVersion(db);

  if (current > steps.length) {
    throw new Error("This data was made by a newer version of Boris. Please update the app.");
  }
  if (current === steps.length) return;

  if (current > 0) {
    db.prepare("VACUUM INTO ?").run(`${file}.v${current}-${Date.now()}.bak`);
  }

  db.exec("BEGIN");
  try {
    for (const sql of steps.slice(current)) {
      db.exec(sql);
    }
    db.exec(`PRAGMA user_version = ${steps.length}`);
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function openDatabase(file) {
  const db = new DatabaseSync(file);
  try {
    if (db.prepare("PRAGMA quick_check").get().quick_check !== "ok") {
      throw new Error("The database is damaged.");
    }
    migrate(db, file);
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}
