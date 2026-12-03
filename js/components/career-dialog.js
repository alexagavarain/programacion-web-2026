// ================================================
// CREATE / UPDATE CAREER DIALOG
// ================================================

import { createCareer, updateCareer } from "../services/api.js";
import { validateCareer } from "../services/validators.js";
import {
  showError,
  resetError,
  resetErrors,
} from "../ui/form-ui.js";
import { successAlert, errorAlert } from "../ui/alerts-ui.js";
import { loader } from "../ui/global-ui.js";

const template = document.createElement("template");
template.innerHTML = `
  <dialog class="modal" aria-labelledby="career-modal-title">
    <form class="form-container" method="POST" novalidate>
      <header class="task-modal__header">
        <h2 class="task-modal__title" id="career-modal-title">Agregar carrera</h2>
        <button class="task-modal__close" id="close-modal-btn" type="button" aria-label="Cerrar modal">
          &times;
        </button>
      </header>
      <div class="task-modal__body">
        <div class="input-field">
          <label class="form-label" for="career-name">Nombre</label>
          <input class="long-form-input" autofocus required maxlength="50" type="text" id="career-name" name="name"
            placeholder="Nombre de la carrera">
          <span class="field-error" data-error-para="name"></span>
        </div>

        <div class="input-field">
          <label class="form-label" for="career-abrev">Abreviatura</label>
          <input class="long-form-input" maxlength="10" type="text" id="career-abrev" name="abrev"
            placeholder="PW" aria-describedby="desc-career-abrev">
          <small id="desc-career-abrev" class="field-hint">Hasta 10 caracteres</small>
          <span class="field-error" data-error-para="abrev"></span>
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

class careerDialog extends HTMLElement {
  connectedCallback() {
    if (this.hasChildNodes()) return;

    this.appendChild(template.content.cloneNode(true));

    this.dialog = this.querySelector("dialog");
    this.form = this.querySelector("form");
    this.dialogTitle = this.querySelector("#career-modal-title");
    this.saveBtn = this.querySelector("#save-modal-btn");

    this.editingcareerId = null;

    // LISTENERS ===========================

    // CLOSE AND CANCEL
    this.querySelector("#close-modal-btn").addEventListener("click", () => this.close());
    this.querySelector("#cancel-modal-btn").addEventListener("click", () => this.close());

    // CLEAR A FIELD ERROR WHILE TYPING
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

  openCreate() {
    this.editingcareerId = null;
    this.dialogTitle.textContent = "Agregar carrera";
    this.form.reset();
    resetErrors(this.form);
    this.dialog.showModal();
  }

  openEdit(career) {
    this.editingcareerId = career.id;
    this.dialogTitle.textContent = "Editar carrera";
    this.form.reset();
    resetErrors(this.form);

    this.form.elements.name.value = career.name || "";
    this.form.elements.abrev.value = career.abrev || "";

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

    const errors = validateCareer(formData);
    if (Object.keys(errors).length > 0) {
      Object.entries(errors).forEach(([fieldName, message]) => {
        showError(this.form, fieldName, message);
      });
      return;
    }

    const payload = {
      name: formData.name.trim(),
      abrev: formData.abrev.trim(),
    };

    loader(this.saveBtn, true, "Guardando...");

    try {
      const isEditing = this.editingcareerId !== null;
      const savedcareer = isEditing
        ? await updateCareer(this.editingcareerId, payload)
        : await createCareer(payload);

      this.close();

      this.dispatchEvent(
        new CustomEvent("career:saved", {
          bubbles: true,
          detail: { career: savedcareer, isEditing },
        })
      );

      successAlert(isEditing ? "Se han guardado los cambios." : "Se ha guardado la carrera.");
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

customElements.define("career-dialog", careerDialog);
