import { validateLogin, validateRegister } from "../services/validators.js";
import {
  resetErrors,
  resetError,
  showError,
  renderLoginForm,
  renderRegisterForm,
} from "../ui/form-ui.js";
import { login, register } from "../services/api.js";

const openLoginBtn = document.getElementById("open-login-btn");
const openRegisterBtn = document.getElementById("open-register-btn");
const formContainer = document.getElementById("form-container");

let user = null;

function switchToLogin() {
  openLoginBtn.classList.add("is-active");
  openRegisterBtn.classList.remove("is-active");
  document.title = "UniTasks · Iniciar sesión";
  renderLoginForm(formContainer);
}

function switchToRegister() {
  openRegisterBtn.classList.add("is-active");
  openLoginBtn.classList.remove("is-active");
  document.title = "UniTasks · Crear cuenta";
  renderRegisterForm(formContainer);
}

// PESTAÑAS SUPERIORES
openLoginBtn.addEventListener("click", switchToLogin);
openRegisterBtn.addEventListener("click", switchToRegister);


formContainer.addEventListener("click", (e) => {
  // Switch desde enlace inferior
  const switchLink = e.target.closest("[data-switch-auth]");
  if (switchLink) {
    e.preventDefault();
    switchLink.dataset.switchAuth === "register" ? switchToRegister() : switchToLogin();
    return;
  }

  // Mostrar / ocultar contraseña
  const toggleBtn = e.target.closest("[data-toggle-password]");
  if (toggleBtn) {
    const wrapper = toggleBtn.closest(".password-input-wrapper");
    const passwordInput = wrapper.querySelector("input");
    const eyeOpen = toggleBtn.querySelector("[data-eye-open]");
    const eyeClosed = toggleBtn.querySelector("[data-eye-closed]");

    const isHidden = passwordInput.type === "password";
    passwordInput.type = isHidden ? "text" : "password";
    eyeOpen.classList.toggle("hidden", isHidden);
    eyeClosed.classList.toggle("hidden", !isHidden);
    toggleBtn.setAttribute(
      "aria-label",
      isHidden ? "Ocultar contraseña" : "Mostrar contraseña"
    );
  }
});

// LIMPIAR ERRORES AL ESCRIBIR
formContainer.addEventListener("input", (e) => {
  const form = e.target.closest("form");
  if (form && e.target.name) {
    resetError(form, e.target.name);
  }
});

// SUBMIT DE LOGIN O REGISTRO
formContainer.addEventListener("submit", (e) => {
  const form = e.target.closest("form");
  if (!form) return;
  e.preventDefault();

  const isRegister = form.dataset.mode === "register";
  access(
    isRegister ? register : login,
    isRegister ? validateRegister : validateLogin,
    form
  );
});

async function access(action, validator, form) {
  resetErrors(form);

  const formData = Object.fromEntries(new FormData(form));
  const errors = validator(formData);

  if (Object.keys(errors).length > 0) {
    Object.entries(errors).forEach(([fieldName, message]) => {
      showError(form, fieldName, message);
    });
    return;
  }

  try {
    user = await action(formData);
    form.reset();
    window.location.href = "pages/tasks.html";
  } catch (error) {
    console.error(error.message);
    showError(form, "password", error.message || "Ocurrió un error al procesar la solicitud");
  }
}

switchToLogin();