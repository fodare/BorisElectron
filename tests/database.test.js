import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { migrate, openDatabase } from "../src/main/database.js";
import { migrations } from "../src/main/migrations.js";

const tempFile = () => path.join(mkdtempSync(path.join(tmpdir(), "boris-")), "test.db");
const version = (db) => db.prepare("PRAGMA user_version").get().user_version;

test("creates the tables once and opens them again", () => {
  const file = tempFile();
  openDatabase(file).close();
  const db = openDatabase(file);
  assert.equal(version(db), migrations.length);
  db.close();
});

test("a failed migration changes nothing", () => {
  const file = tempFile();
  const db = openDatabase(file);
  assert.throws(() => migrate(db, file, [...migrations, "CREATE TABLE extra (a)", "not sql"]));
  assert.equal(version(db), migrations.length);
  assert.equal(db.prepare("SELECT 1 FROM sqlite_master WHERE name = 'extra'").get(), undefined);
  db.close();
});

test("rejects a damaged file", () => {
  const file = tempFile();
  writeFileSync(file, "not a database".repeat(100));
  assert.throws(() => openDatabase(file));
});
