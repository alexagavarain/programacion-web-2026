import "../components/sidebar.js";
import { requireAuth } from "../services/auth-guard.js";
import { getSubjects, getTasks } from "../services/api.js";
import { createLoadMessage } from "../ui/tasks-ui.js";
import {
  updateSubjectsSummary,
  createSubjectsGrid,
  createEmptySubjectsMessage,
} from "../ui/subjects-ui.js";

const subjectsContainer = document.querySelector(".subjects__content");

let userSubjects = [];
let userTasks = [];

async function init() {
  const user = await requireAuth();
  if (!user) return;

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

    loader.remove();

    const totalPending = userTasks.filter((t) => t.status === "PENDIENTE").length;
    updateSubjectsSummary(userSubjects.length, totalPending);

    if (!userSubjects.length) {
      createEmptySubjectsMessage();
      return;
    }

    createSubjectsGrid(userSubjects, userTasks);
  } catch (error) {
    console.error(error);
    loader.textContent = "No pudimos cargar tus materias. Intenta de nuevo.";
  }
}

await init();