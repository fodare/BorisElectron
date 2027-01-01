import { createRecord, deleteRecord, listRecords, updateRecord } from "../records.js";
import { getKey } from "../session.js";
import { handle } from "./handle.js";

function clean(input) {
  const type = input?.type === "income" ? "income" : "expense";
  const amount = /^(\d{1,9})(?:[.,](\d{1,2}))?$/.exec(String(input?.amount).trim());
  const cents = amount ? Number(amount[1]) * 100 + Number((amount[2] ?? "").padEnd(2, "0")) : 0;
  const date = String(input?.date ?? "");
  const category = String(input?.category ?? "").trim();
  if (!cents) throw new Error("Enter an amount like 12,50.");
  if (!date || !category) throw new Error("Enter a date and a category.");
  return { type, cents, date, category };
}

export function registerTransactionHandlers(db) {
  const table = "transactions";
  handle("tx:list", () => listRecords(db, table, getKey()));
  handle("tx:save", (id, input) => {
    if (id) {
      const old = listRecords(db, table, getKey()).find((item) => item.id === id);
      const entry = { ...old, ...clean(input) };
      delete entry.id;
      updateRecord(db, table, getKey(), String(id), entry);
    } else createRecord(db, table, getKey(), clean(input));
  });
  handle("tx:delete", (id) => {
    getKey();
    deleteRecord(db, table, String(id));
  });
}
