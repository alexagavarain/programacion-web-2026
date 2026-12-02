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