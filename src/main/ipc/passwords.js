import { clipboard } from "electron";
import { randomInt } from "node:crypto";
import { createRecord, deleteRecord, listRecords, updateRecord } from "../records.js";
import { getKey } from "../session.js";
import { handle } from "./handle.js";

const CHARACTERS = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%&*?-_";

export function registerPasswordHandlers(db) {
  const all = () => listRecords(db, "passwords", getKey());
  const find = (id) => {
    const entry = all().find((item) => item.id === id);
    if (!entry) throw new Error("Entry not found.");
    return entry;
  };

  handle("pw:list", () => all().map(({ id, name, username }) => ({ id, name, username })));

  handle("pw:save", (id, input) => {
    const name = String(input?.name ?? "").trim();
    const username = String(input?.username ?? "").trim();
    const password = String(input?.password ?? "") || (id ? find(id).password : "");
    if (!name || !password) throw new Error("Enter a name and a password.");

    const entry = { ...(id ? find(id) : {}), name, username, password };
    delete entry.id;
    if (id) updateRecord(db, "passwords", getKey(), id, entry);
    else createRecord(db, "passwords", getKey(), entry);
  });

  handle("pw:delete", (id) => {
    getKey();
    deleteRecord(db, "passwords", String(id));
  });

  handle("pw:generate", () =>
    Array.from({ length: 20 }, () => CHARACTERS[randomInt(CHARACTERS.length)]).join(""),
  );

  handle("pw:copy", (id) => {
    const { password } = find(id);
    clipboard.writeText(password);
    setTimeout(() => {
      if (clipboard.readText() === password) clipboard.clear();
    }, 30_000);
  });
}
