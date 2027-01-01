document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("auth");
  const appArea = document.getElementById("app");
  const title = document.getElementById("auth-title");
  const help = document.getElementById("auth-help");
  const password = document.getElementById("password");
  const repeatField = document.getElementById("repeat-field");
  const repeat = document.getElementById("repeat");
  const errorText = document.getElementById("auth-error");
  const submit = document.getElementById("auth-submit");
  let status;

  async function showScreen() {
    status = (await window.boris.status()).data;
    const setup = status === "setup";

    appArea.hidden = status !== "unlocked";
    form.hidden = status === "unlocked";
    title.textContent = setup ? "Create your master password" : "Unlock Boris";
    submit.textContent = setup ? "Create" : "Unlock";
    help.hidden = !setup;
    repeatField.hidden = !setup;
    form.reset();
    errorText.textContent = "";
    if (!form.hidden) password.focus();
    document.dispatchEvent(new Event(status === "unlocked" ? "boris:unlocked" : "boris:locked"));
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (status === "setup" && password.value !== repeat.value) {
      errorText.textContent = "The passwords do not match.";
      return;
    }

    submit.disabled = true;
    const action = status === "setup" ? window.boris.createVault : window.boris.unlock;
    const result = await action(password.value);
    submit.disabled = false;

    if (result.ok) await showScreen();
    else errorText.textContent = result.error;
  });

  document.getElementById("lock").addEventListener("click", async () => {
    await window.boris.lock();
    await showScreen();
  });

  showScreen();
  window.boris.onLocked(showScreen);
});
