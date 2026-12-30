import assert from "node:assert/strict";
import { test } from "node:test";
import { decrypt, encrypt } from "../src/main/crypto.js";
import { openDatabase } from "../src/main/database.js";
import { createVault, hasVault, unlockVault } from "../src/main/vault.js";

const PASSWORD = "correct horse battery";

test("creates a vault and unlocks it with the right password only", () => {
  const db = openDatabase(":memory:");
  assert.equal(hasVault(db), false);
  const key = createVault(db, PASSWORD);
  assert.deepEqual(unlockVault(db, PASSWORD), key);
  assert.throws(() => unlockVault(db, "wrong password 123"), /Wrong password/);
  assert.throws(() => createVault(db, PASSWORD));
  db.close();
});

test("rejects a short password", () => {
  const db = openDatabase(":memory:");
  assert.throws(() => createVault(db, "short"), /at least/);
  assert.equal(hasVault(db), false);
  db.close();
});

test("rejects moved data", () => {
  const key = Buffer.alloc(32, 1);
  const blob = encrypt("secret", key, "notes:1");
  assert.equal(decrypt(blob, key, "notes:1").toString(), "secret");
  assert.throws(() => decrypt(blob, key, "notes:2"));
});
