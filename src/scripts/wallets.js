document.addEventListener("DOMContentLoaded", () => {
  const get = (id) => document.getElementById(id);
  const newForm = get("wallet-form");
  const actionForm = get("wallet-action");
  const select = actionForm.elements.wallet;
  const errorText = get("wallet-error");
  const format = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });
  const money = (cents) => format.format(cents / 100);
  let action = null;

  function element(tag, text, className = "") {
    const node = document.createElement(tag);
    node.textContent = text;
    node.className = className;
    return node;
  }

  function closeForms() {
    newForm.hidden = true;
    actionForm.hidden = true;
    newForm.reset();
    actionForm.reset();
    errorText.textContent = "";
  }

  function card(wallet) {
    const item = element("li", "");
    item.append(element("span", wallet.name), element("strong", money(wallet.cents)));

    if (wallet.target) {
      const percent = Math.floor((wallet.cents / wallet.target) * 100);
      const bar = document.createElement("progress");
      bar.max = wallet.target;
      bar.value = wallet.cents;
      item.append(element("small", `of ${money(wallet.target)} (${percent}%)`), bar);
    } else {
      item.append(element("small", "No target yet. Use “Set target”."));
    }

    const remove = element("button", "Delete", "link danger");
    remove.type = "button";
    remove.addEventListener("click", async () => {
      if (remove.textContent === "Delete") remove.textContent = "Confirm delete";
      else await finish(await window.boris.wallets.remove(wallet.id));
    });
    item.append(remove);
    return item;
  }

  function historyRows(wallets) {
    const entries = wallets.flatMap((wallet) =>
      (wallet.history ?? []).map((entry) => ({ ...entry, wallet: wallet.name })),
    );

    return entries
      .sort((x, y) => (y.at ?? 0) - (x.at ?? 0))
      .map((entry) => {
        const row = document.createElement("tr");
        const values = [entry.date, entry.action, entry.wallet, money(entry.cents)];
        row.append(...values.map((value) => element("td", value)));
        return row;
      });
  }

  async function load() {
    const result = await window.boris.wallets.summary();
    if (!result.ok) return;
    const { wallets, total, saved, available } = result.data;

    get("overview-text").textContent = `In wallets ${money(saved)} | Available ${money(available)}`;
    get("wallet-summary").textContent =
      `Total ${money(total)}, set aside ${money(saved)}, available ${money(available)}`;
    get("wallet-list").replaceChildren(...wallets.map(card));
    get("wallet-history").replaceChildren(...historyRows(wallets));
    select.replaceChildren(...wallets.map((wallet) => new Option(wallet.name, wallet.id)));
  }

  async function finish(result) {
    if (!result.ok) {
      errorText.textContent = result.error;
      return;
    }
    closeForms();
    await load();
  }

  get("wallet-new").addEventListener("click", () => {
    closeForms();
    newForm.hidden = false;
  });

  for (const button of document.querySelectorAll("[data-wallet-action]")) {
    button.addEventListener("click", () => {
      closeForms();
      action = button.dataset.walletAction;
      get("wallet-action-name").textContent = button.textContent.trim();
      actionForm.hidden = false;
    });
  }

  newForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const { walletName, target } = newForm.elements;
    await finish(await window.boris.wallets.create(walletName.value, target.value));
  });

  actionForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const amount = actionForm.elements.amount.value;
    const result =
      action === "target"
        ? await window.boris.wallets.setTarget(select.value, amount)
        : await window.boris.wallets.move(action, select.value, amount);
    await finish(result);
  });

  for (const button of document.querySelectorAll("[data-wallet-cancel]")) {
    button.addEventListener("click", closeForms);
  }

  for (const view of ["overview", "wallets"]) {
    document.querySelector(`nav button[data-view="${view}"]`).addEventListener("click", load);
  }
  document.addEventListener("boris:unlocked", load);
  document.addEventListener("boris:locked", () => {
    closeForms();
    for (const id of ["wallet-list", "wallet-history", "wallet-summary", "overview-text"]) {
      get(id).replaceChildren();
    }
    select.replaceChildren();
  });
});
