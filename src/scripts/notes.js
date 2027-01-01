document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("note-form");
  const title = document.getElementById("note-title");
  const text = document.getElementById("note-text");
  const list = document.getElementById("note-list");
  const errorText = document.getElementById("note-error");
  const deleteButton = document.getElementById("note-delete");
  let selectedId = null;
  let confirmDelete = false;

  function edit(note) {
    selectedId = note?.id ?? null;
    title.value = note?.title ?? "";
    text.value = note?.text ?? "";
    deleteButton.hidden = !selectedId;
    deleteButton.textContent = "Delete";
    confirmDelete = false;
    errorText.textContent = "";
  }

  async function loadNotes() {
    const result = await window.boris.notes.list();
    if (!result.ok) {
      errorText.textContent = result.error;
      return;
    }
    const items = result.data.map((note) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = note.title;
      button.addEventListener("click", () => edit(note));
      const item = document.createElement("li");
      item.append(button);
      return item;
    });
    list.replaceChildren(...items);
  }

  async function finish(result) {
    if (!result.ok) {
      errorText.textContent = result.error;
      return;
    }
    edit(null);
    await loadNotes();
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const note = { title: title.value, text: text.value };
    const save = selectedId
      ? window.boris.notes.update(selectedId, note)
      : window.boris.notes.create(note);
    await finish(await save);
  });

  document.getElementById("note-new").addEventListener("click", () => edit(null));

  deleteButton.addEventListener("click", async () => {
    if (!confirmDelete) {
      confirmDelete = true;
      deleteButton.textContent = "Click again to delete";
      return;
    }
    await finish(await window.boris.notes.remove(selectedId));
  });

  document.addEventListener("boris:unlocked", loadNotes);

  document.addEventListener("boris:locked", () => {
    edit(null);
    list.replaceChildren();
  });
});
