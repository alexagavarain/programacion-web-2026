import { getSession } from "./api.js";

const LOGIN_URL = "../index.html";

export async function requireAuth() {
  try {
    const user = await getSession();
    if (!user || !user.id) {
      console.log("sesion no iniciada")
      window.location.replace(LOGIN_URL);
      return null;
    }
    return user;
  } catch (error) {
    window.location.replace(LOGIN_URL);
    return null;
  }
}

window.addEventListener("pageshow", (event) => {
  if (event.persisted) {
    requireAuth();
  }
});