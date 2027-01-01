import { createRecord, deleteRecord, listRecords, updateRecord } from "../records.js";
import { getKey } from "../session.js";
import { handle } from "./handle.js";

export function registerWalletHandlers(db) {
  const wallets = () => listRecords(db, "wallets", getKey());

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

  handle("wallets:create", (name) => {
    const clean = String(name).trim();
    if (!clean) throw new Error("Give the wallet a name.");
    createRecord(db, "wallets", getKey(), { name: clean, cents: 0 });
  });

  handle("wallets:move", (id, cents) => {
    const wallet = wallets().find((item) => item.id === id);
    if (!wallet) throw new Error("Wallet not found.");
    if (!Number.isSafeInteger(cents) || cents === 0) throw new Error("Enter an amount.");
    if (wallet.cents + cents < 0) throw new Error("The wallet does not hold that much.");
    if (cents > summary().available) throw new Error("Not enough available money.");
    updateRecord(db, "wallets", getKey(), id, { name: wallet.name, cents: wallet.cents + cents });
  });

  handle("wallets:delete", (id) => {
    getKey();
    deleteRecord(db, "wallets", String(id));
  });
}
