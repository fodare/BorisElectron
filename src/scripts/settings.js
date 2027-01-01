document.addEventListener("DOMContentLoaded", () => {
  window.boris.paths().then((result) => {
    if (!result.ok) return;
    document.getElementById("data-folder").textContent = result.data.folder;
    document.getElementById("database-file").textContent = result.data.database;
  });
  const message = document.getElementById("data-message");
  const backupPassword = document.getElementById("backup-password");
  const oldPassword = document.getElementById("old-password");

  function clear() {
    backupPassword.value = "";
    oldPassword.value = "";
  }

  async function run(button, action) {
    button.disabled = true;
    message.textContent = "Working...";
    const result = await action();
    button.disabled = false;
    message.textContent = result.ok ? result.data : result.error;
    if (result.ok) clear();
    return result;
  }

  const on = (id, action) => {
    const button = document.getElementById(id);
    button.addEventListener("click", () => action(button));
  };

  on("export", (button) => run(button, window.boris.data.export));

  on("restore", (button) => run(button, () => window.boris.data.restore(backupPassword.value)));

  on("import", async (button) => {
    const result = await run(button, () => window.boris.data.import(oldPassword.value));

    if (result.ok) document.dispatchEvent(new Event("boris:unlocked"));
  });

  document.addEventListener("boris:locked", () => {
    clear();
    message.textContent = "";
  });
});
