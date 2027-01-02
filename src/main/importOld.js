import { createDecipheriv, pbkdf2Sync } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { createRecord, listRecords } from "./records.js";

const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));

function decryptOld({ iv, data }, key) {
  const decipher = createDecipheriv("aes-256-cbc", key, Buffer.from(iv, "hex"));
  return decipher.update(data, "hex", "utf8") + decipher.final("utf8");
}

function toTransaction(old) {
  const cents = Math.round(Math.abs(Number(old.transactionAmount)) * 100);
  const type = { credit: "income", debit: "expense" }[old.transactionType];
  if (!type || !cents || !old.transactionDate) throw new Error("A transaction is incomplete.");
  return {
    type,
    cents,
    date: old.transactionDate,
    category: old.transactionCategory || "Other",
    note: old.transactionNote ?? "",
  };
}

function toPassword(old) {
  const name = old.name ?? old.accountName;
  const password = old.accountPassword ?? old.password;
  if (!name || !password) throw new Error("A password entry is incomplete.");
  return {
    name,
    username: old.accountUserName ?? old.username ?? "",
    password,
    url: old.accountUrl ?? "",
    notes: old.accountNotes ?? [],
  };
}

const toNote = (old) => ({ title: old.noteTitle || "Untitled", text: old.noteText ?? "" });

export function readOldData(folder, oldPassword) {
  const check = readJson(path.join(folder, "password.enc"));
  const key = pbkdf2Sync(oldPassword, Buffer.from(check.salt, "hex"), 100_000, 32, "sha256");
  try {
    if (decryptOld(check, key) !== "VALID") throw new Error();
  } catch {
    throw new Error("The old master password is wrong.");
  }

  const read = (name, convert) => {
    const file = path.join(folder, name);
    if (!existsSync(file)) return [];
    return readJson(file).map((entry, index) => {
      try {
        return convert(JSON.parse(decryptOld(entry, key)));
      } catch (error) {
        throw new Error(`${name}, record ${index + 1}: ${error.message}`, { cause: error });
      }
    });
  };

  return {
    passwords: read("accounts.enc", toPassword),
    transactions: read("transactions.enc", toTransaction),
    notes: read("notes.enc", toNote),
  };
}

export function importOldData(db, key, folder, oldPassword) {
  const data = readOldData(folder, oldPassword);
  const tables = Object.keys(data);
  if (tables.some((table) => listRecords(db, table, key).length > 0)) {
    throw new Error("Import only into an app without passwords, transactions or notes.");
  }

  db.exec("BEGIN");
  try {
    for (const table of tables) {
      for (const record of data[table]) createRecord(db, table, key, record);
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
  return tables.map((table) => `${data[table].length} ${table}`).join(", ");
}
