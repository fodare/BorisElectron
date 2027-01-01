import assert from "node:assert/strict";
import { createCipheriv, pbkdf2Sync, randomBytes } from "node:crypto";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { exportBackup, restoreBackup } from "../src/main/backup.js";
import { openDatabase } from "../src/main/database.js";
import { importOldData } from "../src/main/importOld.js";
import { createRecord, listRecords } from "../src/main/records.js";
import { createVault } from "../src/main/vault.js";

const PASSWORD = "correct horse battery";
const folder = () => mkdtempSync(path.join(tmpdir(), "boris-"));

function oldFiles(dir, transactions) {
  const salt = randomBytes(16);
  const key = pbkdf2Sync("old pass", salt, 100_000, 32, "sha256");
  const seal = (text) => {
    const iv = randomBytes(16);
    const cipher = createCipheriv("aes-256-cbc", key, iv);
    const data = cipher.update(text, "utf8", "hex") + cipher.final("hex");
    return { iv: iv.toString("hex"), data };
  };
  const write = (name, value) => writeFileSync(path.join(dir, name), JSON.stringify(value));
  write("password.enc", { salt: salt.toString("hex"), ...seal("VALID") });
  write(
    "transactions.enc",
    transactions.map((item) => seal(JSON.stringify(item))),
  );
}

const good = { transactionType: "debit", transactionAmount: 12.5, transactionDate: "2026-01-02" };

test("imports old records, or nothing at all", () => {
  const db = openDatabase(":memory:");
  const key = createVault(db, PASSWORD);
  const dir = folder();

  oldFiles(dir, [good, { transactionType: "debit" }]);
  assert.throws(() => importOldData(db, key, dir, "old pass"), /record 2/);
  assert.equal(listRecords(db, "transactions", key).length, 0);

  oldFiles(dir, [good]);
  assert.throws(() => importOldData(db, key, dir, "nope"), /wrong/);
  importOldData(db, key, dir, "old pass");
  assert.equal(listRecords(db, "transactions", key)[0].cents, 1250);
  assert.throws(() => importOldData(db, key, dir, "old pass"), /Import only/);
  db.close();
});

test("restores a backup", () => {
  const dir = folder();
  const db = openDatabase(path.join(dir, "a.db"));
  const key = createVault(db, PASSWORD);
  createRecord(db, "notes", key, { title: "kept" });
  exportBackup(db, path.join(dir, "backup.db"));
  db.exec("DELETE FROM notes");

  const restore = (password) =>
    restoreBackup(db, path.join(dir, "backup.db"), password, path.join(dir, "safety.db"));
  assert.throws(() => restore("wrong password 1"), /Wrong password/);
  restore(PASSWORD);
  assert.equal(listRecords(db, "notes", key)[0].title, "kept");
  db.close();
});
