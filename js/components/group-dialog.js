// ================================================
// CREATE / UPDATE GROUP DIALOG
// ================================================

import { createGroup, updateGroup } from "../services/api.js";
import { validateGroup } from "../services/validators.js";
import {
  showError,
  resetError,
  resetErrors,
  createSelectCareerMenu,
} from "../ui/form-ui.js";
import { successAlert, errorAlert } from "../ui/alerts-ui.js";
import { loader } from "../ui/global-ui.js";

const template = document.createElement("template");
template.innerHTML = `
  <dialog class="modal" aria-labelledby="group-modal-title">
    <form class="form-container" method="POST" novalidate>
      <header class="task-modal__header">
        <h2 class="task-modal__title" id="group-modal-title">Agregar grupo</h2>
        <button class="task-modal__close" id="close-modal-btn" type="button" aria-label="Cerrar modal">
          &times;
        </button>
      </header>
      <div class="task-modal__body">
        <div class="input-field">
          <label class="form-label" for="group-career">Carrera</label>
          <select class="long-form-input" required id="group-career" name="career_id"></select>
          <span class="field-error" data-error-para="career_id"></span>
        </div>

        <div class="input-field">
          <label class="form-label" for="group-semester">Semestre</label>
          <select class="long-form-input" required id="group-semester" name="semester">
            <option value="" disabled selected>Selecciona un semestre</option>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
            <option value="5">5</option>
            <option value="6">6</option>
            <option value="7">7</option>
            <option value="8">8</option>
            <option value="9">9</option>
          </select>
          <span class="field-error" data-error-para="semester"></span>
        </div>

        <div class="task-modal__actions">
          <div class="task-modal__right-actions">
            <button id="cancel-modal-btn" type="button">Cancelar</button>
            <button id="save-modal-btn" type="submit">Guardar</button>
          </div>
        </div>
      </div>
    </form>
  </dialog>
`;

class groupDialog extends HTMLElement {
  connectedCallback() {
    if (this.hasChildNodes()) return;

    this.appendChild(template.content.cloneNode(true));

    this.dialog = this.querySelector("dialog");
    this.form = this.querySelector("form");
    this.dialogTitle = this.querySelector("#group-modal-title");
    this.saveBtn = this.querySelector("#save-modal-btn");

    this.editingGroupId = null;

    // LISTENERS ===========================

    // CLOSE AND CANCEL
    this.querySelector("#close-modal-btn").addEventListener("click", () => this.close());
    this.querySelector("#cancel-modal-btn").addEventListener("click", () => this.close());

    // CLEAR A FIELD ERROR WHEN A VALUE IS CHOSEN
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

  // The page loads the careers once and passes them here
  setCareers(careers) {
    createSelectCareerMenu(careers, this.form.elements.career_id);
  }

  openCreate() {
    this.editingGroupId = null;
    this.dialogTitle.textContent = "Agregar grupo";
    this.form.reset();
    resetErrors(this.form);
    this.dialog.showModal();
  }

  openEdit(group) {
    this.editingGroupId = group.id;
    this.dialogTitle.textContent = "Editar grupo";
    this.form.reset();
    resetErrors(this.form);

    this.form.elements.career_id.value = group.career_id;
    this.form.elements.semester.value = group.semester;

    this.dialog.showModal();
  }

  close() {
    this.form.reset();
    resetErrors(this.form);
    this.dialog.close();
  }

  async handleSubmit() {
    resetErrors(this.form);

    const formData = Object.fromEntries(new FormData(this.form));

    const errors = validateGroup(formData);
    if (Object.keys(errors).length > 0) {
      Object.entries(errors).forEach(([fieldName, message]) => {
        showError(this.form, fieldName, message);
      });
      return;
    }

    const payload = {
      career_id: Number(formData.career_id),
      semester: Number(formData.semester),
    };

    loader(this.saveBtn, true, "Guardando...");

    try {
      const isEditing = this.editingGroupId !== null;
      const savedGroup = isEditing
        ? await updateGroup(this.editingGroupId, payload)
        : await createGroup(payload);

      this.close();

      this.dispatchEvent(
        new CustomEvent("group:saved", {
          bubbles: true,
          detail: { group: savedGroup, isEditing },
        })
      );

      successAlert(isEditing ? "Se han guardado los cambios." : "Se ha guardado el grupo.");
    } catch (error) {
      console.error(error);
      // The dialog closes so the alert shows on top, then it reopens with the data kept
      document.activeElement?.blur();
      this.dialog.close();
      await errorAlert("Error", error.message);
      this.dialog.showModal();
    } finally {
      loader(this.saveBtn, false);
    }
  }
}

customElements.define("group-dialog", groupDialog);
