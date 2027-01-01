document.addEventListener("DOMContentLoaded", () => {
  const pages = [
    { view: "transactions", form: "tx-form", list: "tx-list", add: "Add entry" },
    { view: "wallets", form: "wallet-form", list: "wallet-list", add: "Add wallet" },
    { view: "passwords", form: "pw-form", list: "pw-list", add: "Add password" },
    { view: "notes", form: "note-form", list: "note-list", add: "Add note" },
  ];

  for (const page of pages) {
    const section = document.getElementById(page.view);
    const form = document.getElementById(page.form);
    const list = document.getElementById(page.list);

    const search = section.querySelector("#pw-search") ?? document.createElement("input");
    search.type = "search";
    search.placeholder = "Search";
    search.setAttribute("aria-label", "Search");

    const add = document.createElement("button");
    add.type = "button";
    add.className = "primary";

    const toolbar = document.createElement("div");
    toolbar.className = "toolbar";
    toolbar.append(search, add);
    section.querySelector("h1").after(toolbar);

    const showForm = (open) => {
      form.hidden = !open;
      add.textContent = open ? "Close" : `+ ${page.add}`;
    };

    const filter = () => {
      const words = search.value.toLowerCase();
      for (const item of list.children) {
        item.hidden = !item.textContent.toLowerCase().includes(words);
      }
    };

    add.addEventListener("click", () => {
      const open = form.hidden;
      const clear = section.querySelector("#note-new, #pw-clear, [type=reset]");
      if (clear) clear.click();
      else form.reset();
      showForm(open);
    });

    list.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (button && (page.view === "notes" || button.textContent === "Edit")) showForm(true);
    });

    search.addEventListener("input", filter);

    new MutationObserver(() => {
      if (document.activeElement !== search) showForm(false);
      for (const button of list.querySelectorAll("button")) {
        if (button.textContent === "Delete") button.classList.add("danger");
      }
      filter();
    }).observe(list, { childList: true });

    document.addEventListener("boris:locked", () => (search.value = ""));
    showForm(false);
  }
});
