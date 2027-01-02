import { createRecord, deleteRecord, listRecords, updateRecord } from "../records.js";
import { getKey } from "../session.js";
import { handle } from "./handle.js";

function toCents(value) {
  const match = /^(\d{1,9})(?:[.,](\d{1,2}))?$/.exec(String(value).trim());
  const cents = match ? Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0")) : 0;
  if (!cents) throw new Error("Enter an amount like 12,50.");
  return cents;
}

const today = () => new Date().toLocaleDateString("sv-SE");

const ACTIONS = { setAside: "Set aside", spend: "Spent", release: "Released" };

export function registerWalletHandlers(db) {
  const wallets = () => listRecords(db, "wallets", getKey());

  function find(id) {
    const wallet = wallets().find((item) => item.id === id);
    if (!wallet) throw new Error("Choose a wallet.");
    return wallet;
  }

  function save({ id, ...wallet }) {
    updateRecord(db, "wallets", getKey(), id, wallet);
  }

  function summary() {
    const list = wallets();
    let total = 0;
    for (const tx of listRecords(db, "transactions", getKey())) {
      total += tx.type === "income" ? tx.cents : -tx.cents;
    }
    const saved = list.reduce((sum, wallet) => sum + wallet.cents, 0);
    return { wallets: list, total, saved, available: total - saved };
  }

  handle("wallets:summary", summary);

  handle("wallets:create", (name, target) => {
    const clean = String(name).trim();
    if (!clean) throw new Error("Give the wallet a name.");
    const wallet = { name: clean, target: toCents(target), cents: 0, history: [] };
    createRecord(db, "wallets", getKey(), wallet);
  });

  handle("wallets:target", (id, target) => save({ ...find(id), target: toCents(target) }));

  handle("wallets:move", (action, id, amount) => {
    if (!Object.hasOwn(ACTIONS, action)) throw new Error("Unknown action.");
    const wallet = find(id);
    const cents = toCents(amount);
    if (action === "setAside" && cents > summary().available) {
      throw new Error("Not enough available money.");
    }
    if (action !== "setAside" && cents > wallet.cents) {
      throw new Error("The wallet does not hold that much.");
    }

    const entry = { at: Date.now(), date: today(), action: ACTIONS[action], cents };
    wallet.cents += action === "setAside" ? cents : -cents;
    wallet.history = [...(wallet.history ?? []), entry];

    db.exec("BEGIN");
    try {
      save(wallet);
      if (action === "spend") {
        const expense = { type: "expense", cents, date: entry.date, category: wallet.name };
        createRecord(db, "transactions", getKey(), expense);
      }
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  });

  handle("wallets:delete", (id) => {
    getKey();
    deleteRecord(db, "wallets", String(id));
  });
}
