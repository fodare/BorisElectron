document.addEventListener("DOMContentLoaded", () => {
  const list = document.getElementById("wallet-list");
  const form = document.getElementById("wallet-form");
  const errorText = document.getElementById("wallet-error");
  const overview = document.getElementById("overview-text");
  const format = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });
  const money = (cents) => format.format(cents / 100);

  function makeButton(label, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", () => onClick(button));
    return button;
  }

  async function load() {
    const result = await window.boris.wallets.summary();
    if (!result.ok) return;
    const { wallets, saved, available } = result.data;
    //overview.textContent = `Balance ${money(total)} | In wallets ${money(saved)} | Available ${money(available)}`;
    overview.textContent = `In wallets ${money(saved)} | Available ${money(available)}`;

    const items = wallets.map((wallet) => {
      const amount = document.createElement("input");
      amount.placeholder = "Amount";

      const move = async (sign) => {
        const cents = Math.round(Number(amount.value.replace(",", ".")) * 100);
        await finish(await window.boris.wallets.move(wallet.id, sign * cents));
      };

      const item = document.createElement("li");
      item.append(
        `${wallet.name}: ${money(wallet.cents)} `,
        amount,
        makeButton("Set aside", () => move(1)),
        makeButton("Take out", () => move(-1)),
        makeButton("Delete", async (button) => {
          if (button.textContent === "Delete") button.textContent = "Confirm";
          else await finish(await window.boris.wallets.remove(wallet.id));
        }),
      );
      return item;
    });
    list.replaceChildren(...items);
  }

  async function finish(result) {
    errorText.textContent = result.ok ? "" : result.error;
    if (result.ok) await load();
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    await finish(await window.boris.wallets.create(form.elements.walletName.value));
    form.reset();
  });

  for (const view of ["overview", "wallets"]) {
    document.querySelector(`nav button[data-view="${view}"]`).addEventListener("click", load);
  }
  document.addEventListener("boris:unlocked", load);
  document.addEventListener("boris:locked", () => {
    list.replaceChildren();
    overview.textContent = "";
    errorText.textContent = "";
    form.reset();
  });
});
