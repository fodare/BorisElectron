document.addEventListener("DOMContentLoaded", () => {
  const buttons = document.querySelectorAll("nav button[data-view]");
  const views = document.querySelectorAll("main section");

  function showView(name) {
    views.forEach((view) => {
      view.hidden = view.id !== name;
    });

    buttons.forEach((button) => {
      button.classList.toggle("active", button.dataset.view === name);
    });
  }

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      showView(button.dataset.view);
    });
  });

  showView("overview");
});

window.boris.version().then((result) => {
  if (result.ok) document.getElementById("app-version").textContent = `Version ${result.data}`;
});
