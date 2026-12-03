// STORAGE: saves and reads localStorage as JSON

export const STORAGE_KEYS = {
  theme: "unitasks_theme",
  sidebarCollapsed: "unitasks_sidebar_collapsed",
  user: "unitasks_user"
};

// SAVE
export function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`No fue posible guardar "${key}"`, error);
    return false;
  }
}

// READ
export function read(key, fallback = null) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch (error) {
    console.warn(`No fue posible leer "${key}"; se usará el valor por defecto.`, error);
    return fallback;
  }
}

// REMOVE
export function remove(key) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`No fue posible eliminar "${key}"`, error);
    return false;
  }
}