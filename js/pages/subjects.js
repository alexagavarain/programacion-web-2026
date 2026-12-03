import "../components/sidebar.js";
import "../components/subject-dialog.js";
import { requireAuth } from "../services/auth-guard.js";
import { getSubjects, getTasks, deleteSubject, getGroups, getCareers } from "../services/api.js";
import { createLoadMessage } from "../ui/tasks-ui.js";
import { successAlert, errorAlert, confirmAlert } from "../ui/alerts-ui.js";
import {
  updateSubjectsSummary,
  createSubjectsGrid,
  createEmptySubjectsMessage,
} from "../ui/subjects-ui.js";

const subjectsContainer = document.querySelector(".subjects__content");
const newSubjectBtn = document.getElementById("new-subject-button");
const subjectDialog = document.querySelector("subject-dialog");

let userSubjects = [];
let userTasks = [];
let isAdmin = false;

function renderSubjects() {
  const totalPending = userTasks.filter((t) => t.status === "PENDIENTE").length;
  updateSubjectsSummary(userSubjects.length, totalPending, isAdmin);

  if (!userSubjects.length) {
    createEmptySubjectsMessage();
    return;
  }

  createSubjectsGrid(userSubjects, userTasks, { isAdmin });
}

// Groups with a readable label for the admin dialog, e.g. "IDS · 5.º semestre"
async function loadAdminGroups() {
  const [groups, careers] = await Promise.all([getGroups(), getCareers()]);
  const options = groups.map((group) => {
    const career = careers.find((c) => String(c.id) === String(group.career_id));
    return {
      id: group.id,
      label: `${career?.abrev || "Carrera"} · ${group.semester}.º semestre`,
    };
  });
  subjectDialog.setAdminGroups(options);
}

newSubjectBtn.addEventListener("click", () => {
  subjectDialog.openCreate();
});

// The list updates without reloading the page
document.addEventListener("subject:saved", (e) => {
  const { subject, isEditing } = e.detail;

  if (isEditing) {
    const index = userSubjects.findIndex((s) => String(s.id) === String(subject.id));
    if (index !== -1) userSubjects[index] = subject;
  } else {
    userSubjects.push(subject);
  }

  renderSubjects();
});

// EDIT AND DELETE BUTTONS OF THE CARDS
subjectsContainer.addEventListener("click", async (e) => {
  const card = e.target.closest(".subject-card");
  if (!card) return;

  const subject = userSubjects.find((s) => String(s.id) === String(card.dataset.id));
  if (!subject) return;

  if (e.target.closest(".subject-card__edit-btn")) {
    subjectDialog.openEdit(subject);
    return;
  }

  if (e.target.closest(".subject-card__delete-btn")) {
    const confirmed = await confirmAlert(
      `¿Eliminar "${subject.name}"?`,
      isAdmin
        ? "Se quitará de todos los grupos y no podrás recuperarla."
        : "Una vez eliminada, no podrás recuperar esta materia.",
      "Sí, eliminar",
      "Cancelar"
    );
    if (!confirmed) return;

    try {
      await deleteSubject(subject.id);
      userSubjects = userSubjects.filter((s) => String(s.id) !== String(subject.id));
      renderSubjects();
      successAlert("Se ha eliminado la materia.");
    } catch (error) {
      console.error(error);
      errorAlert("No se pudo eliminar la materia", error.message);
    }
  }
});

async function init() {
  const user = await requireAuth();
  if (!user) return;

  isAdmin = user.role === "ADMIN";
  document.body.style.visibility = "visible";

  const loader = createLoadMessage("Cargando tus materias...");
  subjectsContainer.append(loader);

  try {
    const [subjects, tasks] = await Promise.all([
      getSubjects(),
      getTasks(),
    ]);

    userSubjects = subjects;
    userTasks = tasks;

    if (isAdmin) await loadAdminGroups();

    loader.remove();
    renderSubjects();
  } catch (error) {
    console.error(error);
    loader.textContent = "No pudimos cargar tus materias. Intenta de nuevo.";
  }
}

await init();
