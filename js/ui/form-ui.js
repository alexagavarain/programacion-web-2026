// FORM UI FUNCTIONS
let successTimeoutId = null;

export function showError(form, fieldName, message) {
  const span = form.querySelector(`[data-error-para="${fieldName}"]`);
  if (span) span.textContent = message;

  const field = form.elements[fieldName];
  if (field) field.classList.add("invalid");
}

export function resetErrors(form) {
  form.querySelectorAll("[data-error-para]").forEach((span) => (span.textContent = ""));
  form.querySelectorAll(".invalid").forEach((field) => field.classList.remove("invalid"));
}

export function resetError(form, fieldName) {
  const span = form.querySelector(`[data-error-para="${fieldName}"]`);
  if (span) span.textContent = "";

  const field = form.elements[fieldName];
  if (field) field.classList.remove("invalid");
}

export function showSuccessMessage() {
  const successMsg = document.querySelector("#success-message");
  if (!successMsg) return;

  if (successTimeoutId) {
    clearTimeout(successTimeoutId);
  }
  successMsg.classList.remove("hidden");

  successTimeoutId = setTimeout(() => {
    hideSuccessMessage();
  }, 5000);
}

export function hideSuccessMessage() {
  const successMsg = document.querySelector("#success-message");
  if (successMsg) {
    successMsg.classList.add("hidden");
  }
}

export function showRegisterAlert(name) {
  return Swal.fire({
    icon: "success",
    title: "¡Registro exitoso!",
    text: `Te damos la bienvenida, ${name}. Tu cuenta ha sido registrada.`, // name in text, not title (avoids XSS)
  });
}

export function renderLoginForm(container) {
  container.innerHTML = `
    <div class="auth-heading">
      <h1 class="auth-heading__title">Qué bueno verte de nuevo.</h1>
      <p class="auth-heading__subtitle">Inicia sesión para retomar tus pendientes.</p>
    </div>

    <form id="auth-form" data-mode="login" class="auth-form" method="POST" novalidate>
      <div class="input-field">
        <label class="form-label" for="login-email">Correo electrónico</label>
        <input class="long-form-input" required type="email" name="email" id="login-email"
          placeholder="estudiante@alu.uabcs.mx" autocomplete="email" aria-describedby="desc-login-email">
        <small id="desc-login-email" class="field-hint">Usa tu correo @alu.uabcs.mx</small>
        <span class="field-error" data-error-para="email"></span>
      </div>

      <div class="input-field">
        <label class="form-label" for="login-password">Contraseña</label>
        <div class="password-input-wrapper">
          <input class="long-form-input password-input-wrapper__field" type="password" id="login-password"
            name="password" placeholder="Introduce tu contraseña" autocomplete="current-password" required>
          <button type="button" data-toggle-password class="password-input-wrapper__toggle"
            aria-label="Mostrar contraseña">
            <svg data-eye-open width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
            <svg data-eye-closed class="hidden" width="18" height="18" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path
                d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24">
              </path>
              <line x1="1" y1="1" x2="23" y2="23"></line>
            </svg>
          </button>
        </div>
        <span class="field-error" data-error-para="password"></span>
      </div>

      <div class="auth-form__forgot">
        <a href="#" class="auth-link">¿Olvidaste tu contraseña?</a>
      </div>

      <button type="submit" id="login-submit-btn" class="auth-submit-btn">
        Iniciar sesión
      </button>
    </form>

    <p class="auth-register-prompt">
      ¿Aún no tienes cuenta? <button type="button" data-switch-auth="register" class="auth-link auth-link--button">Regístrate gratis</button>
    </p>
  `;
}

export function renderRegisterForm(container) {
  container.innerHTML = `
    <div class="auth-heading">
      <h1 class="auth-heading__title">Crea tu cuenta.</h1>
      <p class="auth-heading__subtitle">Organiza tus materias y entregas en UniTasks.</p>
    </div>

    <form id="auth-form" data-mode="register" class="auth-form" method="POST" novalidate>
      <div class="input-field">
        <label class="form-label" for="inp-name">Nombre(s)</label>
        <input class="long-form-input" autofocus required minlength="3" type="text" name="name" id="inp-name"
          placeholder="Nombre(s)">
        <span class="field-error" data-error-para="name"></span>
      </div>

      <div class="input-field">
        <label class="form-label" for="inp-lastname">Apellidos</label>
        <input class="long-form-input" required minlength="3" type="text" name="last-name" id="inp-lastname"
          placeholder="Primer apellido Segundo apellido">
        <span class="field-error" data-error-para="last-name"></span>
      </div>

      <div class="input-field">
        <label class="form-label" for="inp-email">Correo electrónico</label>
        <input class="long-form-input" required type="email" name="email" id="inp-email"
          placeholder="estudiante@alu.uabcs.mx" autocomplete="email" aria-describedby="desc-inp-email">
        <small id="desc-inp-email" class="field-hint">Usa tu correo @alu.uabcs.mx</small>
        <span class="field-error" data-error-para="email"></span>
      </div>

      <div class="input-field">
        <label class="form-label" for="inp-password">Contraseña</label>
        <div class="password-input-wrapper">
          <input class="long-form-input password-input-wrapper__field" required minlength="8" type="password"
            name="password" id="inp-password" placeholder="Ingresa tu contraseña" autocomplete="new-password"
            aria-describedby="desc-inp-password">
          <button type="button" data-toggle-password class="password-input-wrapper__toggle"
            aria-label="Mostrar contraseña">
            <svg data-eye-open width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
            <svg data-eye-closed class="hidden" width="18" height="18" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path
                d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24">
              </path>
              <line x1="1" y1="1" x2="23" y2="23"></line>
            </svg>
          </button>
        </div>
        <small id="desc-inp-password" class="field-hint">Mínimo 8 caracteres</small>
        <span class="field-error" data-error-para="password"></span>
      </div>

      <div class="input-field">
          <label class="form-label" for="sel-career">Carrera</label>
          <select class="long-form-input" required id="sel-career" name="career"></select>
          <span class="field-error" data-error-para="career"></span>
        </div>

      <div class="input-field">
        <label class="form-label" for="sel-semester">Semestre</label>
        <select class="long-form-input" required id="sel-semester" name="semester">
          <option value="1" selected>1</option>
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

      <button type="submit" id="register-submit-btn" class="auth-submit-btn">
        Registrarme
      </button>
    </form>

    <p class="auth-register-prompt">
      ¿Ya tienes cuenta? <button type="button" data-switch-auth="login" class="auth-link auth-link--button">Inicia sesión</button>
    </p>
  `;
}

export function createSelectCareerMenu(careers, select) {
  if (!select) return;

  select.innerHTML = `<option value="" disabled selected>Selecciona una carrera</option>`;

  careers.forEach((s) => {
    const option = document.createElement("option");
    option.value = s.id;
    option.textContent = s.name;

    select.appendChild(option);
  });
}
