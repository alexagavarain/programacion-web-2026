// ================================================
// CREATE / UPDATE TASK DIALOG
// ================================================

import { createTask, updateTask, deleteTask } from "../services/api.js";
import { validateTask } from "../services/validators.js";
import { createSelectSubjectMenu } from "../ui/tasks-ui.js";
import {
  showError,
  resetError,
  resetErrors,
} from "../ui/form-ui.js";
import {
  successAlert,
  errorAlert,
  confirmAlert
} from "../ui/alerts-ui.js";
import { loader } from "../ui/global-ui.js";

const template = document.createElement("template");
template.innerHTML = `
  <dialog class="modal">
    <form class="form-container" method="POST" novalidate>
      <header class="task-modal__header">
        <h2 class="task-modal__title">Nueva tarea</h2>
        <button class="task-modal__close" id="close-modal-btn" type="button" aria-label="Cerrar modal">
          &times;
        </button>
      </header>
      <div class="task-modal__body">
        <div class="input-field">
          <label class="form-label" for="task-title">Título</label>
          <input class="long-form-input" autofocus required type="text" id="task-title" name="title"
            placeholder="Título de la tarea">
          <span class="field-error" data-error-para="title"></span>
        </div>

        <div class="input-field">
          <label class="form-label" for="task-description">Descripción</label>
          <textarea class="long-form-input text-area" required id="task-description" name="description" rows="5" cols="40"
            placeholder="Escribe una descripción..."></textarea>
        </div>

        <div class="input-field">
          <label class="form-label" for="subject-id">Materia</label>
          <select class="long-form-input" required id="subject-id" name="subjectId"></select>
          <span class="field-error" data-error-para="subjectId"></span>
        </div>

        <div class="task-modal__south">
          <div class="input-field">
            <label class="form-label" for="task-due-date">Fecha</label>
            <input class="long-form-input" required type="date" id="task-due-date" name="due_date">
            <span class="field-error" data-error-para="due_date"></span>
          </div>

          <div class="input-field">
            <label class="form-label" for="task-due-time">Hora</label>
            <input class="long-form-input" required type="time" id="task-due-time" name="due_time">
            <span class="field-error" data-error-para="due_time"></span>
          </div>
        </div>

        <div class="task-modal__actions">
          <button id="delete-modal-btn" class="task-modal__delete-btn" type="button" hidden>
            Eliminar
          </button>
          <div class="task-modal__right-actions">
            <button id="cancel-modal-btn" type="button">Cancelar</button>
            <button id="save-modal-btn" type="submit">Guardar</button>
          </div>
        </div>
      </div>
    </form>
  </dialog>
`;

class TaskDialog extends HTMLElement {
  connectedCallback() {
    if (this.hasChildNodes()) return;

    this.appendChild(template.content.cloneNode(true));

    this.dialog = this.querySelector("dialog");
    this.form = this.querySelector("form");
    this.dialogTitle = this.querySelector(".task-modal__title");
    this.subjectSelect = this.querySelector("#subject-id");
    this.cancelBtn = this.querySelector("#cancel-modal-btn");
    this.saveBtn = this.querySelector("#save-modal-btn");
    this.deleteBtn = this.querySelector("#delete-modal-btn");

    this.editingTaskId = null;

    // LISTENERS ===========================

    // CERRAR
    this.closeBtn = this.querySelector("#close-modal-btn");
    this.closeBtn.addEventListener("click", () => this.close());

    // CANCELAR
    this.cancelBtn.addEventListener("click", () => this.close());

    // ELIMINAR
    this.deleteBtn.addEventListener("click", () => this.handleDelete());

    // LIMPIAR CAMPOS DE ERROR
    this.form.addEventListener("input", (e) => {
      if (e.target.name) {
        resetError(this.form, e.target.name);
      }
    });

    // SUBMIT
    this.form.addEventListener("submit", (e) => {
      e.preventDefault();
      this.handleSubmit();
    });
  }

  // METHODS ====================================

  // CARGAR SELECT SUBJECT MENU
  setSubjects(subjects) {
    createSelectSubjectMenu(subjects);
  }

  // ABRIR MODAL NUEVA TAREA
  openCreate() {
    this.editingTaskId = null;
    this.editingTaskStatus = "PENDIENTE";
    this.dialogTitle.textContent = "Nueva tarea";
    this.form.reset();
    this.deleteBtn.hidden = true;
    resetErrors(this.form);
    this.dialog.showModal();
  }

  // ABRIR MODAL EDITAR TAREA
  openEdit(task) {
    this.editingTaskId = task.id;
    this.editingTaskStatus = task.status || "PENDIENTE";
    this.dialogTitle.textContent = "Editar tarea";
    resetErrors(this.form);
    this.deleteBtn.hidden = false;
    this.form.title.value = task.title;
    this.form.description.value = task.description || "";
    this.form.subjectId.value = task.subjectId;
    this.subjectSelect.value = task.subjectId;
    this.form.due_date.value = task.dueDate || "";
    this.form.due_time.value = task.dueTime || "";

    this.dialog.showModal();
  }

  // CERRAR DIALOG
  close() {
    this.form.reset();
    resetErrors(this.form);
    this.dialog.close();
  }

  async handleSubmit() {
    resetErrors(this.form);

    // Obtener datos
    const formData = Object.fromEntries(new FormData(this.form));
    formData.subjectId = this.subjectSelect.value;

    // Mostrar errores y devolver
    const errors = validateTask(formData);
    if (Object.keys(errors).length > 0) {
      Object.entries(errors).forEach(([fieldName, message]) => {
        showError(this.form, fieldName, message);
      });
      return;
    }

    // Construir tarea
    const payload = {
      title: formData.title,
      description: formData.description || "",
      subjectId: Number(this.subjectSelect.value),
      dueDate: formData.due_date || "",
      dueTime: formData.due_time || "",
      // Conservar el estado: sin esto, una tarea completada vuelve a pendiente al editarla
      status: this.editingTaskStatus,
    };

    //spinner
    loader(this.saveBtn, true, "Guardando...");

    try {
      const isEditing = this.editingTaskId !== null;
      const savedTask = isEditing
        ? await updateTask(this.editingTaskId, payload)
        : await createTask(payload);

      this.close();

      this.dispatchEvent(
        new CustomEvent("task:saved", {
          bubbles: true,
          detail: { task: savedTask, isEditing },
        })
      );

      successAlert(isEditing ? "Se han guardado los cambios." : "Se ha guardado la tarea.");
    } catch (error) {
      console.error(error);
      document.activeElement?.blur();
      this.dialog.close();
      await errorAlert("Error", error.message);
      this.dialog.showModal();
    } finally {
      loader(this.saveBtn, false);
    }
  }

  // ELIMINAR TAREA
  async handleDelete() {
    if (!this.editingTaskId) return;

    const id = this.editingTaskId;
    const title = this.form.title.value.trim() || "esta tarea";

    document.activeElement?.blur();
    this.dialog.close();

    const confirmed = await confirmAlert(
      `¿Eliminar "${title}"?`,
      "Una vez eliminada, no podrás recuperar esta tarea.",
      "Sí, eliminar",
      "Cancelar"
    );

    if (!confirmed) {
      this.dialog.showModal();
      return;
    }

    try {
      await deleteTask(id);
      document.querySelector(`[data-task-id="${id}"]`)?.remove();
      this.form.reset();
      this.editingTaskId = null;

      this.dispatchEvent(
        new CustomEvent("task:deleted", {
          bubbles: true,
          detail: { id },
        })
      );

      successAlert("Se ha eliminado la tarea.");
    } catch (error) {
      this.dialog.showModal();
      errorAlert('Error', error.message);
    }
  }
}

customElements.define("task-dialog", TaskDialog);