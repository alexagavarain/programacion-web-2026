import { validateLogin, validateRegister } from "../services/validators.js";
import {
  resetErrors,
  resetError,
  showError,
  renderLoginForm,
  renderRegisterForm,
  createSelectCareerMenu,
} from "../ui/form-ui.js";
import { loader } from "../ui/global-ui.js"
import { login, register, getCareers } from "../services/api.js";
import { save, read, STORAGE_KEYS } from "../services/storage.js";

const openLoginBtn = document.getElementById("open-login-btn");
const openRegisterBtn = document.getElementById("open-register-btn");
const formContainer = document.getElementById("form-container");

let user = null;
let careers = [];

async function loadCareers() {
  try {
    careers = await getCareers();
  } catch (error) {
    console.error(error);
  }
}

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

  const careersSelec = document.getElementById('sel-career');
  createSelectCareerMenu(careers, careersSelec);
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

  //SPINNER DE CARGA
  const submitBtn = form.querySelector('button[type="submit"]');
  if (!submitBtn) return;

  const isRegister = form.dataset.mode === "register";
  loader(
    submitBtn,
    true,
    isRegister ? "Creando cuenta..." : "Iniciando sesión..."
  );

  try {
    user = await action(formData);
    save(STORAGE_KEYS.user, user);
    form.reset();

    if (user.role === "ADMIN") {
      window.location.href = "pages/subjects.html";
    } else {
      window.location.href = "pages/tasks.html";
    }
  } catch (error) {
    let targetField = "password";

    if (error.status === 409 || error.message.toLowerCase().includes("correo")) {
      targetField = "email";
    } else if (error.message.toLowerCase().includes("grupo")) {
      targetField = "semester";
    }

    loader(submitBtn, false);

    showError(form, targetField, error.message);
  }
}

const existingUser = read(STORAGE_KEYS.user);
if (existingUser?.id) {
  if (existingUser?.role === "ADMIN") {
    window.location.replace("pages/subjects.html");
  } else {
    window.location.replace("pages/tasks.html");
  }
} else {
  switchToLogin();
  await loadCareers();
}