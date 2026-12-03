import "../components/sidebar.js";
import "../components/group-dialog.js";
import { requireAdminAuth } from "../services/auth-guard.js";
import { getGroups, getCareers, deleteGroup } from "../services/api.js";
import { createLoadMessage } from "../ui/tasks-ui.js";
import { successAlert, errorAlert, confirmAlert } from "../ui/alerts-ui.js";
import {
  updateGroupsSummary,
  getGroupLabel,
  createGroupsGrid,
  createEmptyGroupsMessage,
} from "../ui/groups-ui.js";

const groupsContainer = document.querySelector(".groups__content");
const newGroupBtn = document.getElementById("new-group-button");
const groupDialog = document.querySelector("group-dialog");

let groups = [];

function renderGroups() {
  updateGroupsSummary(groups.length);

  if (!groups.length) {
    createEmptyGroupsMessage();
    return;
  }

  createGroupsGrid(groups);
}

newGroupBtn.addEventListener("click", () => {
  groupDialog.openCreate();
});

// The list updates without reloading the page
document.addEventListener("group:saved", (e) => {
  const { group, isEditing } = e.detail;

  if (isEditing) {
    const index = groups.findIndex((g) => String(g.id) === String(group.id));
    if (index !== -1) groups[index] = group;
  } else {
    groups.push(group);
  }

  renderGroups();
});

// EDIT AND DELETE BUTTONS OF THE CARDS
groupsContainer.addEventListener("click", async (e) => {
  const card = e.target.closest(".group-card");
  if (!card) return;

  const group = groups.find((g) => String(g.id) === String(card.dataset.id));
  if (!group) return;

  if (e.target.closest(".group-card__edit-btn")) {
    groupDialog.openEdit(group);
    return;
  }

  if (e.target.closest(".group-card__delete-btn")) {
    const confirmed = await confirmAlert(
      `¿Eliminar "${getGroupLabel(group)}"?`,
      "Sus alumnos quedarán sin grupo y se quitarán sus materias asignadas.",
      "Sí, eliminar",
      "Cancelar"
    );
    if (!confirmed) return;

    try {
      await deleteGroup(group.id);
      groups = groups.filter((g) => String(g.id) !== String(group.id));
      renderGroups();
      successAlert("Se ha eliminado el grupo.");
    } catch (error) {
      console.error(error);
      errorAlert("No se pudo eliminar el grupo", error.message);
    }
  }
});

async function init() {
  // Only the admin manages groups
  const user = await requireAdminAuth();
  if (!user) return;

  document.body.style.visibility = "visible";

  const loader = createLoadMessage("Cargando los grupos...");
  groupsContainer.append(loader);

  try {
    const [fetchedGroups, fetchedCareers] = await Promise.all([
      getGroups(),
      getCareers(),
    ]);

    groups = fetchedGroups;
    groupDialog.setCareers(fetchedCareers);

    loader.remove();
    renderGroups();
  } catch (error) {
    console.error(error);
    loader.textContent = "No pudimos cargar los grupos. Intenta de nuevo.";
  }
}

await init();
