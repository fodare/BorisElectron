import { randomUUID } from "node:crypto";
import { decrypt, encrypt } from "./crypto.js";

const TABLES = ["transactions", "wallets", "passwords", "notes"];

function checkTable(table) {
  if (!TABLES.includes(table)) throw new Error("Unknown table.");
}

const seal = (table, id, data, key) => encrypt(JSON.stringify(data), key, `${table}:${id}`);

export function listRecords(db, table, key) {
  checkTable(table);
  const rows = db.prepare(`SELECT id, payload FROM ${table}`).all();
  return rows.map(({ id, payload }) => ({
    ...JSON.parse(decrypt(payload, key, `${table}:${id}`).toString()),
    id,
  }));
}

export function createRecord(db, table, key, data) {
  checkTable(table);
  const id = randomUUID();
  const payload = seal(table, id, data, key);
  db.prepare(`INSERT INTO ${table} (id, payload) VALUES (?, ?)`).run(id, payload);
  return id;
}

export function updateRecord(db, table, key, id, data) {
  checkTable(table);
  const payload = seal(table, id, data, key);
  const result = db.prepare(`UPDATE ${table} SET payload = ? WHERE id = ?`).run(payload, id);
  if (result.changes !== 1) throw new Error("Record not found.");
}

export function deleteRecord(db, table, id) {
  checkTable(table);
  const result = db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(id);
  if (result.changes !== 1) throw new Error("Record not found.");
}
