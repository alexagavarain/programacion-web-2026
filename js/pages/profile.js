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
    console.table(careers);
  } catch (error) {
    console.error(error);
  }
}

function fillProfileForm(user) {
  profileForm.name.value = user.name || "";
  if (profileForm.last_name) {
    profileForm.last_name.value = user.last_name || "";
  }
  profileForm.email.value = user.email || "";

  createSelectCareerMenu(careers, careerSelect);

  if (user.career_id != null) {
    careerSelect.value = String(user.career_id);
  }

  if (user.semester != null) {
    profileForm.semester.value = String(user.semester);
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
  const name = formData.name.trim();
  const email = formData.email.trim();

  const errors = validateProfile(formData, isAdmin);
  if (Object.keys(errors).length > 0) {
    Object.entries(errors).forEach(([fieldName, message]) => {
      showError(profileForm, fieldName, message);
    });
    return;
  }


  const payload = {
    name,
    email,
    career: formData.career,
    semester: formData.semester.trim(),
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

  // The admin has no group and does not use a student email, so those fields are hidden
  if (isAdmin) {
    careerField.hidden = true;
    semesterField.hidden = true;
    emailHint.hidden = true;
    // Without this, a screen reader would still read the hidden hint
    profileForm.email.setAttribute("aria-describedby", "");
  }

  document.body.style.visibility = "visible";
  await loadCareers();
  fillProfileForm(currentUser);
}

await init();