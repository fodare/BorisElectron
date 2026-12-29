document.addEventListener("DOMContentLoaded", () => {
  const buttons = document.querySelectorAll("nav button");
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
