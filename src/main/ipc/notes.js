import { createRecord, deleteRecord, listRecords, updateRecord } from "../records.js";
import { getKey } from "../session.js";
import { handle } from "./handle.js";

function cleanNote(input) {
  const title = String(input?.title ?? "").trim();
  const text = String(input?.text ?? "");
  if (!title) throw new Error("A note needs a title.");
  return { title, text };
}

export function registerNoteHandlers(db) {
  handle("notes:list", () => listRecords(db, "notes", getKey()));
  handle("notes:create", (note) => createRecord(db, "notes", getKey(), cleanNote(note)));
  handle("notes:update", (id, note) =>
    updateRecord(db, "notes", getKey(), String(id), cleanNote(note)),
  );
  handle("notes:delete", (id) => {
    getKey();
    deleteRecord(db, "notes", String(id));
  });
}
