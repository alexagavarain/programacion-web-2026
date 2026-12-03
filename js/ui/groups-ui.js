const summaryElement = document.querySelector(".page__summary");
const groupsContainer = document.querySelector(".groups__content");

export function updateGroupsSummary(totalGroups) {
  if (!summaryElement) return;
  summaryElement.textContent = `${totalGroups} ${totalGroups === 1 ? "grupo" : "grupos"}`;
}

// Same label as the group checkboxes of the subjects page
export function getGroupLabel(group) {
  return `${group.career_abrev || "Carrera"} · ${group.semester}.º semestre`;
}

export function createGroupsGrid(groups) {
  const grid = document.createElement("div");
  grid.className = "groups__grid";

  groups.forEach((group) => {
    const card = document.createElement("article");
    card.className = "group-card";
    card.dataset.id = group.id;

    const colorBar = document.createElement("div");
    colorBar.className = "group-card__color";

    const body = document.createElement("div");
    body.className = "group-card__body";

    const info = document.createElement("div");

    const header = document.createElement("div");
    header.className = "group-card__header";

    const tags = document.createElement("div");
    tags.className = "group-card__tags";
    tags.append(createElementWithText("span", "group-card__pill", group.career_abrev || "CAR"));

    header.append(tags, createCardActions(group));

    info.append(
      header,
      createElementWithText("p", "group-card__title", `${group.semester}.º semestre`),
    );

    const footer = document.createElement("div");
    footer.className = "group-card__footer";
    footer.append(createElementWithText("span", "", group.career));

    body.append(info, footer);
    card.append(colorBar, body);
    grid.append(card);
  });

  groupsContainer.replaceChildren(grid);
}

function createElementWithText(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  return element;
}

// Edit and delete buttons; the group label goes in the aria-label like in the career cards
function createCardActions(group) {
  const label = getGroupLabel(group);

  const actions = document.createElement("div");
  actions.className = "group-card__actions";

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "group-card__action group-card__edit-btn";
  editBtn.setAttribute("aria-label", `Editar ${label}`);
  editBtn.innerHTML = `
    <svg viewBox="0 0 15 14" width="15" height="14" aria-hidden="true">
      <path fill="currentColor" fill-rule="evenodd" clip-rule="evenodd" d="M8.58843 0.676965C9.51336 -0.225655 11.013 -0.225655 11.9379 0.676965L13.6523 2.35002C14.5772 3.25264 14.5772 4.71607 13.6523 5.61869L6.6428 12.4591H14.2105C14.6465 12.4591 15 12.8041 15 13.2296C15 13.6551 14.6465 14 14.2105 14H0.789474C0.353459 14 0 13.6551 0 13.2296V9.37739C0 9.17306 0.0831765 8.9771 0.231232 8.83262L8.58843 0.676965ZM4.40983 12.4591L12.5358 4.52914C12.8441 4.22826 12.8441 3.74045 12.5358 3.43958L10.8214 1.76652C10.5131 1.46565 10.0132 1.46565 9.70492 1.76652L1.57895 9.69652V12.4591H4.40983Z"/>
    </svg>`;

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "group-card__action group-card__delete-btn";
  deleteBtn.setAttribute("aria-label", `Eliminar ${label}`);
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

export function createEmptyGroupsMessage(message = "Aún no hay grupos registrados.") {
  groupsContainer.innerHTML = `
    <div class="empty-state">
      <p>${message}</p>
    </div>
  `;
}
