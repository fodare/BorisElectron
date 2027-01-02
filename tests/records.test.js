import assert from "node:assert/strict";
import { test } from "node:test";
import { openDatabase } from "../src/main/database.js";
import { createRecord, deleteRecord, listRecords, updateRecord } from "../src/main/records.js";

const key = Buffer.alloc(32, 1);

test("creates, reads, updates and deletes a record", () => {
  const db = openDatabase(":memory:");
  const id = createRecord(db, "notes", key, { title: "first" });
  updateRecord(db, "notes", key, id, { title: "changed" });
  assert.deepEqual(listRecords(db, "notes", key), [{ title: "changed", id }]);
  deleteRecord(db, "notes", id);
  assert.deepEqual(listRecords(db, "notes", key), []);
  assert.throws(() => deleteRecord(db, "notes", id), /not found/);
  db.close();
});

test("stores nothing readable", () => {
  const db = openDatabase(":memory:");
  createRecord(db, "notes", key, { title: "my secret" });
  const { payload } = db.prepare("SELECT payload FROM notes").get();
  assert.equal(Buffer.from(payload).includes("my secret"), false);
  db.close();
});
