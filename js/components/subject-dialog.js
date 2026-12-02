// ================================================
// CREATE / UPDATE SUBJECT DIALOG
// A student saves personal subjects; the admin also picks the groups
// ================================================

import { createSubject, updateSubject } from "../services/api.js";
import { validateSubject } from "../services/validators.js";
import {
  showError,
  resetError,
  resetErrors,
} from "../ui/form-ui.js";
import { successAlert, errorAlert } from "../ui/alerts-ui.js";
import { loader } from "../ui/global-ui.js";

const DEFAULT_COLOR = "#2563EB";

const template = document.createElement("template");
template.innerHTML = `
  <dialog class="modal" aria-labelledby="subject-modal-title">
    <form class="form-container" method="POST" novalidate>
      <header class="task-modal__header">
        <h2 class="task-modal__title" id="subject-modal-title">Agregar materia</h2>
        <button class="task-modal__close" id="close-modal-btn" type="button" aria-label="Cerrar modal">
          &times;
        </button>
      </header>
      <div class="task-modal__body">
        <div class="input-field">
          <label class="form-label" for="subject-name">Nombre</label>
          <input class="long-form-input" autofocus required maxlength="50" type="text" id="subject-name" name="name"
            placeholder="Nombre de la materia">
          <span class="field-error" data-error-para="name"></span>
        </div>

        <div class="input-field">
          <label class="form-label" for="subject-professor">Profesor(a)</label>
          <input class="long-form-input" maxlength="50" type="text" id="subject-professor" name="professor"
            placeholder="Nombre del profesor(a)" aria-describedby="desc-subject-professor">
          <small id="desc-subject-professor" class="field-hint">Opcional</small>
          <span class="field-error" data-error-para="professor"></span>
        </div>

        <div class="task-modal__south">
          <div class="input-field">
            <label class="form-label" for="subject-abrev">Abreviatura</label>
            <input class="long-form-input" maxlength="10" type="text" id="subject-abrev" name="abrev"
              placeholder="PW" aria-describedby="desc-subject-abrev">
            <small id="desc-subject-abrev" class="field-hint">Hasta 10 caracteres</small>
            <span class="field-error" data-error-para="abrev"></span>
          </div>

          <div class="input-field">
            <label class="form-label" for="subject-credits">Créditos</label>
            <input class="long-form-input" type="number" min="0" step="1"
              id="subject-credits" name="credits" placeholder="0" aria-describedby="desc-subject-credits">
            <small id="desc-subject-credits" class="field-hint">Número entero</small>
            <span class="field-error" data-error-para="credits"></span>
          </div>
        </div>

        <div class="input-field">
          <label class="form-label" for="subject-color">Color</label>
          <div class="subject-modal__color">
            <span class="subject-modal__swatch" aria-hidden="true"></span>
            <!-- Same colors that api/subjects.php accepts -->
            <select class="long-form-input" id="subject-color" name="color" aria-describedby="desc-subject-color">
              <option value="#2563EB">Azul</option>
              <option value="#0A92B3">Turquesa</option>
              <option value="#40A471">Verde</option>
              <option value="#B95E1A">Naranja</option>
              <option value="#BE185D">Rosa</option>
              <option value="#7C3AED">Morado</option>
            </select>
          </div>
          <small id="desc-subject-color" class="field-hint">Identifica la materia en tus tareas</small>
        </div>

        <fieldset class="subject-modal__groups" aria-describedby="desc-subject-groups" hidden>
          <legend class="form-label">Grupos</legend>
          <small id="desc-subject-groups" class="field-hint">Los alumnos de estos grupos verán la materia</small>
          <div class="subject-modal__group-list"></div>
          <span class="field-error" data-error-para="groupIds"></span>
        </fieldset>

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

class SubjectDialog extends HTMLElement {
  connectedCallback() {
    if (this.hasChildNodes()) return;

    this.appendChild(template.content.cloneNode(true));

    this.dialog = this.querySelector("dialog");
    this.form = this.querySelector("form");
    this.dialogTitle = this.querySelector("#subject-modal-title");
    this.saveBtn = this.querySelector("#save-modal-btn");
    this.groupsFieldset = this.querySelector(".subject-modal__groups");
    this.groupList = this.querySelector(".subject-modal__group-list");
    this.swatch = this.querySelector(".subject-modal__swatch");

    this.isAdmin = false;
    this.editingSubjectId = null;

    // LISTENERS ===========================

    // CLOSE AND CANCEL
    this.querySelector("#close-modal-btn").addEventListener("click", () => this.close());
    this.querySelector("#cancel-modal-btn").addEventListener("click", () => this.close());

    // CLEAR A FIELD ERROR WHILE TYPING
    this.form.addEventListener("input", (e) => {
      if (e.target.name === "groupId") {
        resetError(this.form, "groupIds");
      } else if (e.target.name) {
        resetError(this.form, e.target.name);
      }

      if (e.target.name === "color") this.updateSwatch();
    });

    // SUBMIT
    this.form.addEventListener("submit", (e) => {
      e.preventDefault();
      this.handleSubmit();
    });
  }

  // METHODS ====================================

  // Only the admin sees the groups; each option is { id, label }
  setAdminGroups(groups) {
    this.isAdmin = true;
    this.groupsFieldset.hidden = false;
    this.groupList.replaceChildren(
      ...groups.map((group) => {
        const option = document.createElement("label");
        option.className = "subject-modal__group-option";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.name = "groupId";
        checkbox.value = group.id;

        // append also takes text, and text is never read as HTML
        option.append(checkbox, group.label);
        return option;
      })
    );
  }

  // The sample next to the select shows the chosen color
  updateSwatch() {
    this.swatch.style.backgroundColor = this.form.elements.color.value;
  }

  openCreate() {
    this.editingSubjectId = null;
    this.dialogTitle.textContent = "Agregar materia";
    this.form.reset();
    resetErrors(this.form);
    this.updateSwatch();
    this.dialog.showModal();
  }

  openEdit(subject) {
    this.editingSubjectId = subject.id;
    this.dialogTitle.textContent = "Editar materia";
    this.form.reset();
    resetErrors(this.form);

    this.form.elements.name.value = subject.name || "";
    this.form.elements.professor.value = subject.professor || "";
    this.form.elements.abrev.value = subject.abrev || "";
    this.form.elements.credits.value = subject.credits ?? "";
    this.form.elements.color.value = (subject.color || DEFAULT_COLOR).toUpperCase();
    // A color that is not in the list leaves the select empty, so it goes back to the default
    if (!this.form.elements.color.value) this.form.elements.color.value = DEFAULT_COLOR;
    this.updateSwatch();

    const groupIds = (subject.groups || []).map((group) => String(group.id));
    this.groupList.querySelectorAll("input[name=groupId]").forEach((checkbox) => {
      checkbox.checked = groupIds.includes(checkbox.value);
    });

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
    const groupIds = [...this.groupList.querySelectorAll("input[name=groupId]:checked")].map((checkbox) => Number(checkbox.value));

    const errors = validateSubject(formData, { isAdmin: this.isAdmin, groupIds });
    if (Object.keys(errors).length > 0) {
      Object.entries(errors).forEach(([fieldName, message]) => {
        showError(this.form, fieldName, message);
      });
      return;
    }

    const payload = {
      name: formData.name.trim(),
      professor: formData.professor.trim(),
      abrev: formData.abrev.trim(),
      credits: formData.credits,
      color: formData.color,
    };
    if (this.isAdmin) payload.groupIds = groupIds;

    loader(this.saveBtn, true, "Guardando...");

    try {
      const isEditing = this.editingSubjectId !== null;
      const savedSubject = isEditing
        ? await updateSubject(this.editingSubjectId, payload)
        : await createSubject(payload);

      this.close();

      this.dispatchEvent(
        new CustomEvent("subject:saved", {
          bubbles: true,
          detail: { subject: savedSubject, isEditing },
        })
      );

      successAlert(isEditing ? "Se han guardado los cambios." : "Se ha guardado la materia.");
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

customElements.define("subject-dialog", SubjectDialog);
