const TASKS_URL = new URL("../../api/tasks.php", import.meta.url).href;
const SUBJECTS_URL = new URL("../../api/subjects.php", import.meta.url).href;

export async function getTasks() {
  const res = await fetch(TASKS_URL);
  if (!res.ok) throw new Error(res.status);
  return await res.json();
}

export async function getTaskById(id) {
  const res = await fetch(`${TASKS_URL}?id=${id}`);
  if (!res.ok) throw new Error(res.status);
  return await res.json();
}

export async function getSubjects() {
  const res = await fetch(SUBJECTS_URL);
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

