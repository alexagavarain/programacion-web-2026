// THEME
export function applyTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
  const themeButton = document.querySelector("#theme-button");
  const themeLabel = document.querySelector(".theme-switch__label")
  if (themeButton) themeButton.setAttribute("aria-pressed", String(theme === "dark")); // tells screen readers if dark mode is on
  if (themeLabel) {
    themeLabel.textContent = theme === 'dark' ? "Modo oscuro" : "Modo claro";
  }
}

export function loader(button, isLoading, loadingText = "Cargando...") {
  if (isLoading) {
    button.dataset.originalHtml = button.innerHTML;
    button.disabled = true;
    button.innerHTML = `<span class="btn-spinner" aria-hidden="true"></span>${loadingText}`;
  } else {
    button.disabled = false;
    if (button.dataset.originalHtml) {
      button.innerHTML = button.dataset.originalHtml;
    }
  }
}