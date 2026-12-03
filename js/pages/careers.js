import "../components/sidebar.js";
import "../components/career-dialog.js";
import { requireAuth } from "../services/auth-guard.js";
import { getCareers, deleteCareer } from "../services/api.js";
import { createLoadMessage } from "../ui/tasks-ui.js";
import { successAlert, errorAlert, confirmAlert } from "../ui/alerts-ui.js";
import {
  updateCareersSummary,
  createCareersGrid,
  createEmptyCareersMessage,
} from "../ui/careers-ui.js";

const careersContainer = document.querySelector(".careers__content");
const newCareerBtn = document.getElementById("new-career-button");
const careerDialog = document.querySelector("career-dialog");

let careers = [];
let isAdmin = false;

function renderCareers() {
  updateCareersSummary(careers.length);

  if (!careers.length) {
    createEmptyCareersMessage();
    return;
  }

  createCareersGrid(careers);
}

newCareerBtn.addEventListener("click", () => {
  careerDialog.openCreate();
});

// The list updates without reloading the page
document.addEventListener("career:saved", (e) => {
  const { career, isEditing } = e.detail;

  if (isEditing) {
    const index = careers.findIndex((s) => String(s.id) === String(career.id));
    if (index !== -1) careers[index] = career;
  } else {
    careers.push(career);
  }

  renderCareers();
});

// EDIT AND DELETE BUTTONS OF THE CARDS
careersContainer.addEventListener("click", async (e) => {
  const card = e.target.closest(".career-card");
  if (!card) return;

  const career = careers.find((s) => String(s.id) === String(card.dataset.id));
  if (!career) return;

  if (e.target.closest(".career-card__edit-btn")) {
    careerDialog.openEdit(career);
    return;
  }

  if (e.target.closest(".career-card__delete-btn")) {
    const confirmed = await confirmAlert(
      `¿Eliminar "${career.name}"?`,
      isAdmin
        ? "Se quitará de todos los grupos y no podrás recuperarla."
        : "Una vez eliminada, no podrás recuperar esta carrera.",
      "Sí, eliminar",
      "Cancelar"
    );
    if (!confirmed) return;

    try {
      await deleteCareer(career.id);
      careers = careers.filter((s) => String(s.id) !== String(career.id));
      renderCareers();
      successAlert("Se ha eliminado la carrera.");
    } catch (error) {
      console.error(error);
      errorAlert("No se pudo eliminar la carrera", error.message);
    }
  }
});

async function init() {
  const user = await requireAuth();
  if (!user) return;

  isAdmin = user.role === "ADMIN";
  document.body.style.visibility = "visible";

  const loader = createLoadMessage("Cargando las carreras...");
  careersContainer.append(loader);

  try {
    const [fetchedCareers] = await Promise.all([
      getCareers(),
    ]);

    careers = fetchedCareers;

    loader.remove();
    renderCareers();
  } catch (error) {
    console.error(error);
    loader.textContent = "No pudimos cargar las carreras. Intenta de nuevo.";
  }
}

await init();
