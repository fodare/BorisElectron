document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("pw-form");
  const list = document.getElementById("pw-list");
  const search = document.getElementById("pw-search");
  const message = document.getElementById("pw-message");
  let entries = [];
  let selectedId = null;

  function reset() {
    selectedId = null;
    form.reset();
    form.elements.password.type = "password";
    message.textContent = "";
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

  function show() {
    const words = search.value.toLowerCase();
    const matches = entries.filter((e) => `${e.name} ${e.username}`.toLowerCase().includes(words));

    const items = matches.map((entry) => {
      const item = document.createElement("li");
      item.append(
        cell(entry.name),
        cell(entry.username),
        cell("••••••••"),
        makeButton("Copy", async () => {
          const result = await window.boris.passwords.copy(entry.id);
          message.textContent = result.ok ? "Copied. Clears in 30 seconds." : result.error;
        }),
        makeButton("Edit", () => {
          reset();
          selectedId = entry.id;
          form.elements.entryName.value = entry.name;
          form.elements.username.value = entry.username;
          message.textContent = "Leave the password empty to keep it.";
        }),
        makeButton("Delete", async (button) => {
          if (button.textContent === "Delete") button.textContent = "Confirm";
          else await finish(await window.boris.passwords.remove(entry.id));
        }),
      );
      return item;
    });
    list.replaceChildren(...items);
  }

  async function load() {
    const result = await window.boris.passwords.list();
    if (!result.ok) return;
    entries = result.data;
    show();
  }

  async function finish(result) {
    if (!result.ok) {
      message.textContent = result.error;
      return;
    }
    reset();
    await load();
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const { entryName, username, password } = form.elements;
    const data = { name: entryName.value, username: username.value, password: password.value };
    await finish(await window.boris.passwords.save(selectedId, data));
  });

  document.getElementById("pw-generate").addEventListener("click", async () => {
    const result = await window.boris.passwords.generate();
    if (!result.ok) return;
    form.elements.password.value = result.data;
    form.elements.password.type = "text";
  });

  document.getElementById("pw-clear").addEventListener("click", reset);
  search.addEventListener("input", show);

  document.addEventListener("boris:unlocked", load);
  document.addEventListener("boris:locked", () => {
    reset();
    search.value = "";
    entries = [];
    list.replaceChildren();
  });
});
