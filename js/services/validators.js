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

  if (isEmpty(email)) errors.email = "Ingresa tu correo institucional";
  else if (!isEmailValid(email)) errors.email = "El correo institucional no es válido";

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
