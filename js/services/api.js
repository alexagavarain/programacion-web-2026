const TASKS_URL = new URL("../../api/tasks.php", import.meta.url).href;
const CAREERS_URL = new URL("../../api/careers.php", import.meta.url).href;
const SUBJECTS_URL = new URL("../../api/subjects.php", import.meta.url).href;

export async function getSubjects() {
  const res = await fetch(SUBJECTS_URL);
  if (!res.ok) throw new Error(res.status);
  return await res.json();
}

// A student saves personal subjects; the admin saves subjects with their groups
async function saveSubject(url, method, subjectData) {
  const response = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(subjectData)
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Error al guardar la materia");
  }

  return data;
}

export const createSubject = (subjectData) => saveSubject(SUBJECTS_URL, "POST", subjectData);
export const updateSubject = (id, subjectData) => saveSubject(`${SUBJECTS_URL}?id=${id}`, "PUT", subjectData);

export async function deleteSubject(id) {
  const response = await fetch(`${SUBJECTS_URL}?id=${id}`, {
    method: "DELETE",
  });

  if (response.status === 204) {
    return true;
  }

  const data = await response.json();
  throw new Error(data.error || "Error al eliminar la materia");
}

// GROUPS (admin assigns subjects to them) ---------------------------------------------
const GROUPS_URL = new URL("../../api/groups.php", import.meta.url).href;

export async function getGroups() {
  const res = await fetch(GROUPS_URL);
  if (!res.ok) throw new Error(res.status);
  return await res.json();
}

export async function createGroup(groupData) {
  const response = await fetch(GROUPS_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(groupData)
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Error al guardar el grupo.");
  }

  return data;
}

export async function updateGroup(id, groupData) {
  const response = await fetch(`${GROUPS_URL}?id=${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(groupData)
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Error al guardar el grupo.");
  }

  return data;
}

export async function deleteGroup(id) {
  const response = await fetch(`${GROUPS_URL}?id=${id}`, {
    method: "DELETE",
  });

  if (response.status === 204) {
    return true;
  }

  const data = await response.json();
  throw new Error(data.error || "Error al eliminar el grupo");
}

// TASKS -----------------------------------------------------------------------------

export async function getTasks() {
  const res = await fetch(TASKS_URL);
  if (!res.ok) throw new Error(res.status);
  return await res.json();
}

export async function searchTask(search) {
  const res = await fetch(`${TASKS_URL}?search=${encodeURIComponent(search.trim())}`);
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
  if (!response.ok) throw new Error(response.status); // an expired session answers 401
  return await response.json();
}

// CARRERAS -------------------------------------------------------------------------

export async function getCareers() {
  const res = await fetch(CAREERS_URL);
  if (!res.ok) throw new Error(res.status);
  return await res.json();
}

export async function createCareer(careerData) {
  const response = await fetch(CAREERS_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(careerData)
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Error al guardar la carrera.");
  }

  return data;
}

export async function updateCareer(id, careerData) {
  const response = await fetch(`${CAREERS_URL}?id=${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(careerData)
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Error al guardar la carrera.");
  }

  return data;
}

export async function deleteCareer(id) {
  const response = await fetch(`${CAREERS_URL}?id=${id}`, {
    method: "DELETE",
  });

  if (response.status === 204) {
    return true;
  }

  const data = await response.json();
  throw new Error(data.error || "Error al eliminar la carrera");
}



// USUARIOS ----------------------------------------------------------------------------
const PROFILE_URL = new URL("../../api/profile.php", import.meta.url).href;

export async function updateProfile(data) {
  const response = await fetch(PROFILE_URL, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });

  const body = await response.json();

  if (!response.ok) {
    throw new Error(body.error || "Error al guardar tu perfil");
  }

  return body;
}