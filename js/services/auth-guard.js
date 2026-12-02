import { getSession } from "./api.js";
import { read, save, remove, STORAGE_KEYS } from "./storage.js";

const LOGIN_URL = "../index.html";

export async function requireAuth() {
  const cachedUser = read(STORAGE_KEYS.user);
  if (!cachedUser?.id) {
    window.location.replace(LOGIN_URL);
    return null;
  }

  try {
    const freshUser = await getSession();
    save(STORAGE_KEYS.user, freshUser);
    return freshUser;
  } catch {
    remove(STORAGE_KEYS.user);
    window.location.replace(LOGIN_URL);
    return null;
  }
}

export async function requireAdminAuth() {
  const user = await requireAuth();
  if (!user) return null;

  if (user.role !== "ADMIN") {
    window.location.replace("tasks.html");
    return null;
  }
  return user;
}

window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    requireAuth();
  }
});