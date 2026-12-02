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
import { validateRegister } from "../services/validators.js";

const profileForm = document.getElementById("profile-form");
const saveBtn = document.getElementById("save-profile-btn");
const careerSelect = document.getElementById("profile-career");

let currentUser = null;
let careers = [];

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

  validateRegister(name, email);

  const payload = {
    name,
    email,
    career: formData.career,
    semester: formData.semester.trim(),
  };

  loader(saveBtn, true, "Guardando...");

  try {
    console.log(payload);
    // const updatedUser = await updateProfile(payload);
    // currentUser = { ...currentUser, ...updatedUser };
    // fillProfileForm(currentUser);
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
  document.body.style.visibility = "visible";
  await loadCareers();
  fillProfileForm(currentUser);
}

await init();