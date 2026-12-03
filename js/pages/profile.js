import "../components/sidebar.js";
import { requireAuth } from "../services/auth-guard.js";
import { updateProfile, getCareers } from "../services/api.js";
import {
  resetError,
  resetErrors,
  showError,
  createSelectCareerMenu,
} from "../ui/form-ui.js";
import { successAlert, errorAlert } from "../ui/alerts-ui.js";
import { loader } from "../ui/global-ui.js";
import { validateProfile } from "../services/validators.js";

const profileForm = document.getElementById("profile-form");
const saveBtn = document.getElementById("save-profile-btn");
const careerSelect = document.getElementById("profile-career");
const careerField = document.getElementById("profile-career-field");
const semesterField = document.getElementById("profile-semester-field");
const emailHint = document.getElementById("desc-profile-email");

let currentUser = null;
let careers = [];
let isAdmin = false;

async function loadCareers() {
  try {
    careers = await getCareers();
  } catch (error) {
    console.error("Error al cargar carreras:", error);
  }
}

function fillProfileForm(user) {
  profileForm.name.value = user.name || "";

  if (profileForm.last_name) {
    profileForm.last_name.value = user.last_name || "";
  }

  profileForm.email.value = user.email || "";

  if (!isAdmin) {
    createSelectCareerMenu(careers, careerSelect);

    if (user.career_id != null) {
      careerSelect.value = String(user.career_id);
    }

    if (profileForm.semester && user.semester != null) {
      profileForm.semester.value = String(user.semester);
    }
  }
}

profileForm.addEventListener("input", (e) => {
  if (e.target.name) {
    resetError(profileForm, e.target.name);
  }
});

profileForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  resetErrors(profileForm);

  const formData = Object.fromEntries(new FormData(profileForm));
  const errors = validateProfile(formData, isAdmin);

  if (Object.keys(errors).length > 0) {
    Object.entries(errors).forEach(([fieldName, message]) => {
      showError(profileForm, fieldName, message);
    });
    return;
  }

  // Solo incluimos career y semester si no es ADMIN
  const payload = {
    name: formData.name.trim(),
    last_name: formData.last_name ? formData.last_name.trim() : "",
    email: formData.email.trim(),
    ...(isAdmin
      ? {}
      : {
        career: formData.career,
        semester: formData.semester ? formData.semester.trim() : "",
      }),
  };

  loader(saveBtn, true, "Guardando...");

  try {
    const updatedUser = await updateProfile(payload);
    currentUser = { ...currentUser, ...updatedUser };
    fillProfileForm(currentUser);
    successAlert("Se han guardado los cambios de tu perfil.");
  } catch (error) {
    console.error(error);
    errorAlert("Error", error.message);
  } finally {
    loader(saveBtn, false);
  }
});

async function init() {
  const user = await requireAuth();
  if (!user) return;

  currentUser = user;
  isAdmin = user.role === "ADMIN";

  if (isAdmin) {
    careerField.hidden = true;
    semesterField.hidden = true;
    emailHint.hidden = true;

    careerSelect.required = false;
    profileForm.semester.required = false;

    const emailLabel = document.querySelector('label[for="profile-email"]');
    if (emailLabel) emailLabel.textContent = "Correo electrónico";
    profileForm.email.placeholder = "admin@uabcs.mx";
    profileForm.email.removeAttribute("aria-describedby");
  } else {
    await loadCareers();
  }

  fillProfileForm(currentUser);
  document.body.style.visibility = "visible";
}

await init();