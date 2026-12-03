const summaryElement = document.querySelector(".page__summary");
const subjectsContainer = document.querySelector(".subjects__content");

export function updateSubjectsSummary(totalSubjects, pendingTasks, isAdmin = false) {
  if (!summaryElement) return;

  if (isAdmin) {
    summaryElement.textContent = `${totalSubjects} ${totalSubjects === 1 ? "materia" : "materias"
      }`;
  } else {
    summaryElement.textContent = `${totalSubjects} ${totalSubjects === 1 ? "materia" : "materias"
      } · ${pendingTasks} ${pendingTasks === 1 ? "tarea pendiente" : "tareas pendientes"}`;
  }
}

// Students type subject names now, so all text goes in with textContent, not innerHTML
export function createSubjectsGrid(subjects, tasks = [], { isAdmin = false } = {}) {
  const grid = document.createElement("div");
  grid.className = "subjects__grid";

  subjects.forEach((subject) => {
    const subjectTasks = tasks.filter(
      (t) => String(t.subjectId) === String(subject.id)
    );
    const pending = subjectTasks.filter((t) => t.status === "PENDIENTE").length;
    const color = subject.color || "#2563eb";
    const abrev = subject.abrev || `MAT-${subject.id}`;
    const teacher = subject.teacher || subject.professor || "Docente por asignar";
    const credits = subject.credits || 0;
    // The admin manages every subject; a student only their personal ones
    const canEdit = isAdmin || subject.personal;

    const card = document.createElement("article");
    card.className = "subject-card";
    card.style.setProperty("--subject-color", color);
    card.dataset.id = subject.id;

    const colorBar = document.createElement("div");
    colorBar.className = "subject-card__color";
    colorBar.style.backgroundColor = color;

    const body = document.createElement("div");
    body.className = "subject-card__body";

    const info = document.createElement("div");

    const header = document.createElement("div");
    header.className = "subject-card__header";

    const tags = document.createElement("div");
    tags.className = "subject-card__tags";
    tags.append(createElementWithText("span", "subject-card__pill", abrev));
    if (subject.personal) {
      tags.append(createElementWithText("span", "subject-card__tag", "Personal"));
    }
    header.append(tags);

    if (canEdit) {
      header.append(createCardActions(subject));
    }

    info.append(
      header,
      createElementWithText("p", "subject-card__title", subject.name),
      createElementWithText("p", "subject-card__teacher", teacher)
    );

    if (isAdmin) {
      const groups = (subject.groups || []).map((group) => group.label).join(", ");
      info.append(createElementWithText("p", "subject-card__groups", groups ? `Grupos: ${groups}` : "Sin grupos asignados"));
    }

    const footer = document.createElement("div");
    footer.className = "subject-card__footer";
    footer.append(
      createElementWithText("span", "", `${pending} ${pending === 1 ? "pendiente" : "pendientes"}`),
      createElementWithText("span", "subject-card__pill", `Créditos: ${credits}`)
    );

    body.append(info, footer);
    card.append(colorBar, body);
    grid.append(card);
  });

  subjectsContainer.replaceChildren(grid);
}

function createElementWithText(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  return element;
}

// Edit and delete buttons; the name goes in the aria-label like in the task cards
function createCardActions(subject) {
  const actions = document.createElement("div");
  actions.className = "subject-card__actions";

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "subject-card__action subject-card__edit-btn";
  editBtn.setAttribute("aria-label", `Editar ${subject.name}`);
  // Same pencil as edit-icon.svg, inline so it takes the text color (3:1 or more on both themes)
  editBtn.innerHTML = `
    <svg viewBox="0 0 15 14" width="15" height="14" aria-hidden="true">
      <path fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" d="M8.58843 0.676965C9.51336 -0.225655 11.013 -0.225655 11.9379 0.676965L13.6523 2.35002C14.5772 3.25264 14.5772 4.71607 13.6523 5.61869L6.6428 12.4591H14.2105C14.6465 12.4591 15 12.8041 15 13.2296C15 13.6551 14.6465 14 14.2105 14H0.789474C0.353459 14 0 13.6551 0 13.2296V9.37739C0 9.17306 0.0831765 8.9771 0.231232 8.83262L8.58843 0.676965ZM4.40983 12.4591L12.5358 4.52914C12.8441 4.22826 12.8441 3.74045 12.5358 3.43958L10.8214 1.76652C10.5131 1.46565 10.0132 1.46565 9.70492 1.76652L1.57895 9.69652V12.4591H4.40983Z"/>
    </svg>`;

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "subject-card__action subject-card__delete-btn";
  deleteBtn.setAttribute("aria-label", `Eliminar ${subject.name}`);
  deleteBtn.innerHTML = `
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polyline points="3 6 5 6 21 6"></polyline>
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
      <path d="M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
    </svg>`;

  actions.append(editBtn, deleteBtn);
  return actions;
}

export function createEmptySubjectsMessage(message = "Aún no tienes materias registradas.") {
  subjectsContainer.innerHTML = ""
  const container = document.createElement("div");
  container.classList.add("empty-container");

  const msg = document.createElement("p");
  msg.textContent = "No tienes materias asignadas.";
  msg.classList.add("load-msg");

  container.append(msg);
  subjectsContainer.append(container);
}