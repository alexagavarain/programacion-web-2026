// ================================================
// TASK DETAILS DIALOG (READ-ONLY)

const template = document.createElement("template");
template.innerHTML = `
  <dialog class="modal">
    <form class="form-container">
      <header class="task-modal__header">
        <h2 class="task-modal__title">Detalles de la tarea</h2>
        <button class="task-details__close" id="close-details-btn" type="button" aria-label="Cerrar modal">
          &times;
        </button>
      </header>

      <div class="task-modal__body">
        <div class="input-field">
          <label class="form-label" for="detail-title">Título</label>
          <input class="long-form-input" type="text" id="detail-title" readonly>
        </div>

        <div class="input-field">
          <label class="form-label" for="detail-description">Descripción</label>
          <textarea class="long-form-input text-area" id="detail-description" rows="5" cols="40" readonly></textarea>
        </div>

        <div class="task-modal__south">
          <div class="input-field">
            <label class="form-label" for="detail-subject">Materia</label>
            <input class="long-form-input" type="text" id="detail-subject" readonly>
          </div>

          <div class="input-field">
            <label class="form-label" for="detail-status">Estado</label>
            <input class="long-form-input" type="text" id="detail-status" readonly>
          </div>
        </div>

        <div class="task-modal__south">
          <div class="input-field">
            <label class="form-label" for="detail-due-date">Fecha</label>
            <input class="long-form-input" type="date" id="detail-due-date" readonly>
          </div>

          <div class="input-field">
            <label class="form-label" for="detail-due-time">Hora</label>
            <input class="long-form-input" type="time" id="detail-due-time" readonly>
          </div>
        </div>

        <div class="task-modal__actions">
          <div class="task-modal__right-actions">
            <button id="cancel-modal-btn" type="button">Cerrar</button>
            <button id="save-modal-btn" type="button">Editar</button>
          </div>
        </div>
      </div>
    </form>
  </dialog>
`;

class TaskDetails extends HTMLElement {
  connectedCallback() {
    if (this.hasChildNodes()) return;

    this.appendChild(template.content.cloneNode(true));

    this.dialog = this.querySelector("dialog");
    this.titleInput = this.querySelector("#detail-title");
    this.descriptionInput = this.querySelector("#detail-description");
    this.subjectInput = this.querySelector("#detail-subject");
    this.statusInput = this.querySelector("#detail-status");
    this.dueDateInput = this.querySelector("#detail-due-date");
    this.dueTimeInput = this.querySelector("#detail-due-time");

    this.closeBtn = this.querySelector("#close-details-btn");
    this.closeFooterBtn = this.querySelector("#cancel-modal-btn");
    this.editBtn = this.querySelector("#save-modal-btn");
    this.deleteBtn = this.querySelector("#delete-details-btn");

    this.currentTask = null;

    // CERRAR
    this.closeBtn.addEventListener("click", () => this.close());
    this.closeFooterBtn.addEventListener("click", () => this.close());
    this.dialog.addEventListener("click", (e) => {
      if (e.target === this.dialog) this.close();
    });

    // EDITAR 
    this.editBtn.addEventListener("click", () => {
      if (!this.currentTask) return;
      const task = this.currentTask;
      this.close();
      this.dispatchEvent(
        new CustomEvent("task:edit-request", {
          bubbles: true,
          detail: { task },
        })
      );
    });

  }

  open(task, subject = null) {
    this.currentTask = task;

    this.titleInput.value = task.title || "";
    this.descriptionInput.value = task.description?.trim() || "";
    this.subjectInput.value = subject?.name || task.subjectName || "Sin materia";
    this.statusInput.value = task.status === "COMPLETADA" ? "Completada" : "Pendiente";
    this.dueDateInput.value = task.dueDate || "";
    this.dueTimeInput.value = task.dueTime || "";

    this.dialog.showModal();
  }

  close() {
    this.currentTask = null;
    this.dialog.close();
  }
}

customElements.define("task-details", TaskDetails);