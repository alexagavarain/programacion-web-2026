import "../components/sidebar.js";
import "../components/task-dialog.js";
import "../components/tasks-details.js";
import { requireAuth } from "../services/auth-guard.js";
import { getTasks, getSubjects, updateTask } from "../services/api.js";
import {
  updateTasksCount,
  createTaskCards,
  createSubjectMenu,
  emptyTasksContainers,
  changeTaskStatus,
  createTasksLayout,
  createLoadMessage,
  createEmptyTasksMessage,
} from "../ui/tasks-ui.js";
import { errorAlert } from "../ui/alerts-ui.js";

const subjectsMenu = document.querySelector(".subjects-menu");
const tasksPageContainer = document.querySelector(".tasks__content");
const newTaskBtn = document.getElementById("new-task-button");
const taskDialog = document.querySelector("task-dialog");
const taskDetails = document.querySelector("task-details");

subjectsMenu.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const subjectId = btn.dataset.id;

  if (subjectId === "all") {
    if (!userTasks.length) {
      updateTasksCount(0, 0);
      return createEmptyTasksMessage();
    }

    createTasksLayout();
    resetTasks(userTasks);
  } else {
    filterTasksBySubject(subjectId);
  }
});

newTaskBtn.addEventListener("click", () => {
  taskDialog.setSubjects(userSubjects);
  taskDialog.openCreate();
});

tasksPageContainer.addEventListener("click", async (e) => {
  const taskCard = e.target.closest(".task-card");
  if (!taskCard) return;

  const taskId = taskCard.dataset.id;
  const task = userTasks.find((t) => String(t.id) === String(taskId));
  if (!task) return;

  //Click en checkbox
  const checkbox = e.target.closest(".task-card__check");
  if (checkbox) {
    e.stopPropagation();

    const newStatus = task.status === "PENDIENTE" ? "COMPLETADA" : "PENDIENTE";

    try {
      const updatedTask = await updateTask(task.id, {
        ...task,
        status: newStatus,
      });

      task.status = updatedTask.status ?? newStatus;
      changeTaskStatus(task.status, taskCard);
      countTasks(userTasks);
      updateTasksCount(pendingCount, completedCount);
    } catch (error) {
      console.error("Error al actualizar el estado:", error);
      errorAlert("No se pudo actualizar la tarea", error.message);
    }
    return;
  }

  // Clic en  editar
  const editTaskBtn = e.target.closest(".task-card__edit-btn");
  if (editTaskBtn) {
    e.stopPropagation();
    taskDialog.setSubjects(userSubjects);
    taskDialog.openEdit(task);
    return;
  }

  // Clic en card
  const subject = userSubjects.find((s) => String(s.id) === String(task.subjectId));
  taskDetails.open(task, subject);
});

//Conectar editar entre details y dialog
document.addEventListener("task:edit-request", (e) => {
  taskDialog.setSubjects(userSubjects);
  taskDialog.openEdit(e.detail.task);
});

document.addEventListener("task:saved", (e) => {
  const { task, isEditing } = e.detail;

  const enrichedTask = {
    ...task,
    status: task.status || "PENDIENTE",
    subject: userSubjects.find((s) => String(s.id) === String(task.subjectId)),
  };

  if (isEditing) {
    const index = userTasks.findIndex((t) => String(t.id) === String(task.id));
    if (index !== -1) userTasks[index] = enrichedTask;
  } else {
    userTasks.push(enrichedTask);
  }

  createTasksLayout();
  resetTasks(userTasks);
});

// Informar al DOM de que se elimino una tarea
document.addEventListener("task:deleted", (e) => {
  const deletedId = e.detail.id;
  userTasks = userTasks.filter((t) => String(t.id) !== String(deletedId));
  createTasksLayout();
  resetTasks(userTasks);
});


let userTasks = [];
let userSubjects = [];
let pendingCount = 0;
let completedCount = 0;

async function init() {
  const user = await requireAuth();
  if (!user) return;

  document.body.style.visibility = "visible";

  const loader = createLoadMessage("Cargando tus tareas...");
  tasksPageContainer.append(loader);

  try {
    const [subjects, rawTasks] = await Promise.all([
      getSubjects(),
      getTasks(),
    ]);

    userSubjects = subjects;
    userTasks = rawTasks.map((task) => ({
      ...task,
      subject: userSubjects.find((s) => String(s.id) === String(task.subjectId)),
    }));

    loader.remove();

    if (!subjects.length) {
      createEmptyTasksMessage();
      return;
    }

    createSubjectMenu(userSubjects);

    if (!userTasks.length || !userSubjects.length) {
      updateTasksCount(0, 0);
      createEmptyTasksMessage();
      return;
    }

    createTasksLayout();
    resetTasks(userTasks);

    //abrir dialog al buscar una tarea en otra pagina
    const urlParams = new URLSearchParams(window.location.search);
    const editId = urlParams.get("edit");

    if (editId) {
      const cleanUrl = `${window.location.pathname}${window.location.hash}`;
      window.history.replaceState({}, "", cleanUrl);

      const targetTask = userTasks.find((t) => String(t.id) === String(editId));
      if (targetTask) {
        taskDialog.setSubjects(userSubjects);
        taskDialog.openEdit(targetTask);
      }
    }
  } catch (error) {
    console.error(error);
    loader.textContent = "No pudimos cargar tu información. Intenta de nuevo.";
  }
}

function resetTasks(tasks) {
  emptyTasksContainers();
  createTaskCards(tasks);
  countTasks(tasks);
  updateTasksCount(pendingCount, completedCount);
}

function countTasks(tasks) {
  pendingCount = 0;
  completedCount = 0;
  tasks?.forEach((t) =>
    t.status === "PENDIENTE" ? pendingCount++ : completedCount++
  );
}

function filterTasksBySubject(subjectId) {
  const subjectTasks = userTasks.filter(
    (t) => String(t.subject?.id) === String(subjectId)
  );

  if (!subjectTasks.length) {
    updateTasksCount(0, 0);
    return createEmptyTasksMessage();
  }

  createTasksLayout();
  resetTasks(subjectTasks);
}

await init();