# UniTasks

Aplicación web para la gestión académica de tareas y materias universitarias, diseñada para organizar entregas por asignatura, controlar estados de avance y administrar información académica por carrera y semestre.

---

## Características principales

* **Gestión de tareas:** Creación, edición, eliminación, filtrado por materia y cambio de estado (`PENDIENTE` / `COMPLETADA`) con fechas relativas (Day.js) e indicador visual para entregas próximas o vencidas.
* **Buscador rápido:** Búsqueda instantánea con *debounce* desde la barra lateral para localizar y editar tareas desde cualquier vista.
* **Vista de materias:** Visualización de asignaturas asociadas al grupo académico del estudiante.
* **Autenticación y roles:** Registro e inicio de sesión basados en sesiones PHP (`USER` y `ADMIN`), validación de formularios en cliente/servidor y control de acceso por rol.
* **Perfil y configuración:** Edición de datos personales/académicos (carrera y semestre) y selector persistente de tema claro/oscuro (`localStorage`).
* **Interfaz adaptable:** Barra lateral colapsable en escritorio, menú responsivo en móvil y arquitectura modular con Web Components nativos (`<sidebar-component>`, `<task-dialog>`).

---

## Tecnologías utilizadas

* **Frontend:** HTML5, CSS3 (metodología BEM + utilidades Tailwind CSS), JavaScript ES6+ modular, Web Components, Day.js (`es`, `relativeTime`, `calendar`).
* **Backend:** PHP 8+ (API REST con respuestas JSON y manejo de sesiones).
* **Base de datos:** MySQL / MariaDB con PDO y consultas preparadas.
* **Servidor local:** XAMPP (Apache) / Nginx + PHP FastCGI.

---

## Estructura del proyecto

```text
unitasks/
├── index.html                  # Inicio de sesión y registro
├── pages/
│   ├── tasks.html              # Tablero principal de tareas
│   ├── subjects.html           # Vista de materias
│   ├── profile.html            # Perfil del usuario
│   └── settings.html           # Configuración y preferencias
├── css/
│   └── style.css               # Estilos globales, temas y componentes
├── js/
│   ├── components/             # Web Components (sidebar.js, task-dialog.js, etc.)
│   ├── pages/                  # Lógica por vista (tasks.js, profile.js, settings.js, etc.)
│   ├── services/               # Cliente API (api.js), guardia de sesión, almacenamiento y validadores
│   └── ui/                     # Renderizado DOM, alertas y utilidades visuales
├── api/
│   ├── db.php                  # Conexión PDO a MySQL
│   ├── auth.php                # Control de sesión y autorización por rol
│   ├── helpers.php             # Lectura de JSON y respuestas HTTP estandarizadas
│   ├── login.php               # Autenticación de usuarios
│   ├── logout.php              # Cierre de sesión
│   ├── session.php             # Verificación de sesión activa
│   ├── tasks.php               # CRUD y búsqueda de tareas
│   ├── subjects.php            # CRUD de materias (solo ADMIN para escritura)
│   ├── careers.php             # CRUD de carreras (solo ADMIN para escritura)
│   └── groups.php              # CRUD de grupos/semestres (solo ADMIN para escritura)
└── assets/
    ├── icons/                  # Íconos SVG de interfaz y estados
    └── img/                    # Logotipo e imágenes de la aplicación