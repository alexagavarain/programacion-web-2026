export const isEmpty = (value) => !value || value.trim().length === 0;

export const hasMinLength = (value, min) => {
  return value.trim().length >= min;
}

export const isNameValid = (name) => {
  return /^[a-zA-ZáéíóúÁÉÍÓÚñÑ]+(\s[a-zA-ZáéíóúÁÉÍÓÚñÑ]+)*$/.test(name);
};

export const isEmailValid = (email) => {
  return email === 'admin@uabcs.mx' || /^[a-zA-Z0-9._%+-]+@alu\.uabcs\.mx$/.test(email);
}

export function validateRegister({ name, "last-name": lastName, email, password, career }) {
  const errors = {};

  if (isEmpty(name)) errors.name = "Ingresa tu(s) nombre(s)";
  else if (!hasMinLength(name, 3)) errors.name = "El nombre debe contener mínimo 3 letras";
  else if (!isNameValid(name)) errors.name = "Este campo no acepta caracteres numéricos ni especiales";

  if (isEmpty(lastName)) errors["last-name"] = "Ingresa tu(s) apellido(s)"
  else if (!hasMinLength(lastName, 3)) errors["last-name"] = "Tu apellido debe contener mínimo 3 letras";
  else if (!isNameValid(lastName)) errors["last-name"] = "Este campo no acepta caracteres numéricos ni especiales"

  if (isEmpty(email)) errors.email = "Ingresa tu correo institucional";
  else if (!isEmailValid(email)) errors.email = "El correo institucional no es válido";

  if (isEmpty(password)) errors.password = "Ingresa tu nueva contraseña"
  else if (!hasMinLength(password, 8)) errors.password = "La contraseña debe tener al menos 8 caracteres";

  if (!career || Number(career <= 0)) errors.career = "Elige una carrera";

  return errors;
}

export function validateLogin({ email, password }) {
  const errors = {};

  const adminEmail = "admin@uabcs.mx";

  if (isEmpty(email)) errors.email = "Ingresa tu correo institucional";
  else if (!isEmailValid(email) && email !== adminEmail) errors.email = "El correo institucional no es válido";

  if (isEmpty(password)) errors.password = "Ingresa tu contraseña"

  return errors;
}

export function validateTask({ title, subjectId, due_date }) {
  const errors = {};

  if (isEmpty(title)) errors.title = "Ingresa el título de la tarea"
  if (!subjectId || Number(subjectId <= 0)) errors.subjectId = "Elige una materia";
  if (isEmpty(due_date)) errors.due_date = "Elige una fecha";
  return errors;
}

export function validateProfile({ name, "last_name": lastName, email, career, semester }, isAdmin = false) {
  const errors = {};

  if (isEmpty(name)) errors.name = "Ingresa tu nombre";
  else if (!hasMinLength(name, 3)) errors.name = "El nombre debe contener mínimo 3 letras";
  else if (!isNameValid(name.trim())) errors.name = "Este campo no acepta caracteres numéricos ni especiales";

  if (isEmpty(lastName)) errors["last_name"] = "Ingresa tu(s) apellido(s)"
  else if (!hasMinLength(lastName, 3)) errors["last_name"] = "Tu apellido debe contener mínimo 3 letras";
  else if (!isNameValid(lastName)) errors["last_name"] = "Este campo no acepta caracteres numéricos ni especiales"

  if (isEmpty(email)) errors.email = "Ingresa tu correo institucional";
  else if (!isEmailValid(email.trim())) errors.email = "El correo institucional no es válido";

  // The admin has no group, so career and semester are only for students
  if (!isAdmin) {
    if (!career || Number(career) <= 0) errors.career = "Elige una carrera";
    if (!semester || Number(semester) <= 0) errors.semester = "Elige un semestre";
  }

  return errors;
}

// Same limits as api/subjects.php; the admin must pick at least one group
export function validateSubject({ name, abrev, professor, credits }, { isAdmin = false, groupIds = [] } = {}) {
  const errors = {};

  if (isEmpty(name)) errors.name = "Ingresa el nombre de la materia";
  else if (name.trim().length > 50) errors.name = "El nombre no puede tener más de 50 caracteres";

  if (abrev && abrev.trim().length > 10) errors.abrev = "La abreviatura no puede tener más de 10 caracteres";

  if (professor && professor.trim().length > 50) errors.professor = "El nombre no puede tener más de 50 caracteres";

  if (credits !== "" && (!Number.isInteger(Number(credits)) || Number(credits) < 0)) {
    errors.credits = "Escribe un número entero de 0 en adelante";
  }

  if (isAdmin && groupIds.length === 0) errors.groupIds = "Elige al menos un grupo";

  return errors;
}

export function validateCareer({ name, abrev }) {
  const errors = {};

  if (isEmpty(name)) errors.name = "Ingresa el nombre de la carrera";
  else if (name.trim().length > 50) errors.name = "El nombre no puede tener más de 50 caracteres";

  if (abrev && abrev.trim().length > 10) errors.abrev = "La abreviatura no puede tener más de 10 caracteres";

  return errors;
}

// Same limits as api/groups.php
export function validateGroup({ career_id, semester }) {
  const errors = {};

  if (!career_id || Number(career_id) <= 0) errors.career_id = "Elige una carrera";
  if (!semester || Number(semester) < 1 || Number(semester) > 9) errors.semester = "Elige un semestre";

  return errors;
}
