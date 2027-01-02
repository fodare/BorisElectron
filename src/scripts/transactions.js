document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("tx-form");
  const list = document.getElementById("tx-list");
  const errorText = document.getElementById("tx-error");
  const money = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });
  let selectedId = null;

  function reset() {
    selectedId = null;
    form.reset();
    errorText.textContent = "";
  }

  function cell(text) {
    const span = document.createElement("span");
    span.textContent = text;
    return span;
  }

  function makeButton(label, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", () => onClick(button));
    return button;
  }

  function edit(tx) {
    selectedId = tx.id;
    form.type.value = tx.type;
    form.amount.value = (tx.cents / 100).toFixed(2);
    form.date.value = tx.date;
    form.category.value = tx.category;
  }

  async function finish(result) {
    if (!result.ok) {
      errorText.textContent = result.error;
      return;
    }
    reset();
    await load();
  }

  async function load() {
    const result = await window.boris.transactions.list();
    if (!result.ok) {
      errorText.textContent = result.error;
      return;
    }
    const newestFirst = result.data.sort((a, b) => b.date.localeCompare(a.date));
    const items = newestFirst.map((tx) => {
      const sign = tx.type === "income" ? "+" : "-";
      const item = document.createElement("li");
      const remove = makeButton("Delete", async (button) => {
        if (button.textContent === "Delete") button.textContent = "Confirm";
        else await finish(await window.boris.transactions.remove(tx.id));
      });
      item.append(
        cell(tx.date),
        cell(tx.category),
        cell(sign + money.format(tx.cents / 100)),
        makeButton("Edit", () => edit(tx)),
        remove,
      );
      return item;
    });
    list.replaceChildren(...items);
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    await finish(await window.boris.transactions.save(selectedId, data));
  });

  form.addEventListener("reset", () => (selectedId = null));
  document.querySelector('nav button[data-view="transactions"]').addEventListener("click", load);
  document.addEventListener("boris:unlocked", load);
  document.addEventListener("boris:locked", () => {
    reset();
    list.replaceChildren();
  });
});
