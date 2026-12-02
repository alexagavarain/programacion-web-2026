import "../components/sidebar.js";
import { requireAuth } from "../services/auth-guard.js";
import { save, STORAGE_KEYS } from "../services/storage.js";
import { applyTheme } from "../ui/global-ui.js";

const settingsForm = document.getElementById("settings-form");

// THEME
function currentTheme() {
  return document.body.classList.contains("dark") ? "dark" : "light";
}

function syncThemeOptions() {
  settingsForm.elements.theme.value = currentTheme();
}

settingsForm.addEventListener("change", (e) => {
  if (e.target.name !== "theme") return;

  applyTheme(e.target.value);
  save(STORAGE_KEYS.theme, e.target.value);
});

// The sidebar switch also changes the theme, so the options follow it
document.addEventListener("click", (e) => {
  if (e.target.closest("#theme-button")) syncThemeOptions();
});

async function init() {
  const user = await requireAuth();
  if (!user) return;

  document.body.style.visibility = "visible";
  syncThemeOptions();
}

await init();
