// TASKS ----------------------------------------------------------------
const TASKS_URL = new URL("../../api/tasks.php", import.meta.url).href;
const CAREERS_URL = new URL("../../api/careers.php", import.meta.url).href;
const SUBJECTS_URL = new URL("../../api/subjects.php", import.meta.url).href;


export async function getSubjects() {
  const res = await fetch(SUBJECTS_URL);
  if (!res.ok) throw new Error(res.status);
  return await res.json();
}

// TASKS -----------------------------------------------------------------------------

export async function getTasks() {
  const res = await fetch(TASKS_URL);
  if (!res.ok) throw new Error(res.status);
  return await res.json();
}

export async function searchTask(search) {
  const res = await fetch(`${TASKS_URL}?search=${search}`);
  if (!res.ok) throw new Error(res.status);
  return await res.json();
}

export async function getTaskById(id) {
  const res = await fetch(`${TASKS_URL}?id=${id}`);
  if (!res.ok) throw new Error(res.status);
  return await res.json();
}

export async function createTask(taskData) {
  const response = await fetch(TASKS_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(taskData)
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Error al guardar la tarea");
  }

  return data;
}

export async function updateTask(id, taskData) {
  const response = await fetch(`${TASKS_URL}?id=${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(taskData)
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Error al guardar la tarea");
  }

  return data;
}

export async function deleteTask(id) {
  const response = await fetch(`${TASKS_URL}?id=${id}`, {
    method: "DELETE",
  });

  if (response.status === 204) {
    return true;
  }

  const data = await response.json();
  throw new Error(data.error || "Error al eliminar la tarea");
}

// SESSION --------------------------------------------------------
const REGISTER_URL = new URL("../../api/register.php", import.meta.url).href;
const LOGIN_URL = new URL("../../api/login.php", import.meta.url).href;
const LOGOUT_URL = new URL("../../api/logout.php", import.meta.url).href;
const SESSION_URL = new URL("../../api/session.php", import.meta.url).href;


async function send(url, data) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const body = await response.json();
  if (!response.ok) {
    const error = new Error(body.error ?? "Error inesperado");
    error.status = response.status;
    throw error;
  }
  return body;
}

export const register = (data) => send(REGISTER_URL, data);
export const login = (data) => send(LOGIN_URL, data);

export async function logout() {
  await fetch(LOGOUT_URL, { method: "POST" });
}

export async function getSession() {
  const response = await fetch(SESSION_URL);
  const user = await response.json();
  return user;
}

// CARRERAS -------------------------------------------------------------------------

export async function getCareers() {
  const res = await fetch(CAREERS_URL);
  if (!res.ok) throw new Error(res.status);
  return await res.json();
}

// USUARIOS ----------------------------------------------------------------------------

export async function updateProfile(data) {
  return data;
}