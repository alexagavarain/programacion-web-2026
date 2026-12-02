const summaryElement = document.querySelector(".page__summary");
const subjectsContainer = document.querySelector(".subjects__content");

export function updateSubjectsSummary(totalSubjects, pendingTasks) {
  if (!summaryElement) return;
  summaryElement.textContent = `${totalSubjects} ${totalSubjects === 1 ? "materia" : "materias"
    } · ${pendingTasks} ${pendingTasks === 1 ? "tarea pendiente" : "tareas pendientes"}`;
}

export function createSubjectsGrid(subjects, tasks = []) {
  const grid = document.createElement("div");
  grid.className = "subjects__grid";

  grid.innerHTML = subjects
    .map((subject) => {
      const subjectTasks = tasks.filter(
        (t) => String(t.subjectId) === String(subject.id)
      );
      const pending = subjectTasks.filter((t) => t.status === "PENDIENTE").length;
      const color = subject.color || "#2563eb";
      const abrev = subject.abrev || `MAT-${subject.id}`;
      const teacher = subject.teacher || subject.professor || "Docente por asignar";
      const credits = subject.credits || 0;

      return `
        <article class="subject-card" style="--subject-color: ${color};" data-id="${subject.id}">
          <div class="subject-card__color" style="background-color: ${color};"></div>

          <div class="subject-card__body">
            <div>
              <div class="subject-card__header">
                <span class="subject-card__pill">${abrev}</span>
              </div>
              <p class="subject-card__title">${subject.name}</p>
              <p class="subject-card__teacher">${teacher}</p>
            </div>

            <div class="subject-card__footer">
              <span><strong>${pending}</strong> pendientes</span>
              <span class="subject-card__pill">Créditos: ${credits}</span>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  subjectsContainer.replaceChildren(grid);
}

export function createEmptySubjectsMessage(message = "Aún no tienes materias registradas.") {
  subjectsContainer.innerHTML = `
    <div class="empty-state">
      <p>${message}</p>
    </div>
  `;
}