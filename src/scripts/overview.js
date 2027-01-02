document.addEventListener("DOMContentLoaded", () => {
  const search = document.getElementById("overview-search");
  const rows = document.getElementById("overview-rows");
  const format = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });
  const money = (cents) => format.format(cents / 100);
  let transactions = [];

  function matches(tx, words) {
    const plain = (tx.cents / 100).toFixed(2);
    const text = [tx.category, plain, plain.replace(".", ","), money(tx.cents)];
    return text.join(" ").toLowerCase().includes(words);
  }

  function showRows() {
    const words = search.value.trim().toLowerCase();
    const found = transactions.filter((tx) => matches(tx, words));

    rows.replaceChildren(
      ...found.map((tx) => {
        const row = document.createElement("tr");
        const sign = tx.type === "income" ? "+" : "−";
        for (const value of [tx.date, tx.category, sign + money(tx.cents)]) {
          const cell = document.createElement("td");
          cell.textContent = value;
          row.append(cell);
        }
        return row;
      }),
    );
    document.getElementById("overview-empty").hidden = found.length > 0;
  }

  async function load() {
    const result = await window.boris.transactions.list();
    if (!result.ok) return;
    transactions = result.data.sort((a, b) => b.date.localeCompare(a.date));

    const now = new Date();
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    let balance = 0;
    let income = 0;
    let spending = 0;
    for (const tx of transactions) {
      balance += tx.type === "income" ? tx.cents : -tx.cents;
      if (!tx.date.startsWith(month)) continue;
      if (tx.type === "income") income += tx.cents;
      else spending += tx.cents;
    }
    document.getElementById("card-balance").textContent = money(balance);
    document.getElementById("card-income").textContent = money(income);
    document.getElementById("card-spending").textContent = money(spending);
    showRows();
  }

  search.addEventListener("input", showRows);
  document.querySelector('nav button[data-view="overview"]').addEventListener("click", load);
  document.addEventListener("boris:unlocked", load);
  document.addEventListener("boris:locked", () => {
    transactions = [];
    search.value = "";
    rows.replaceChildren();
    for (const id of ["card-balance", "card-income", "card-spending"]) {
      document.getElementById(id).textContent = "";
    }
  });
});
