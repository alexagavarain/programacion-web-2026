# UniTasks

Aplicación web para la gestión académica de tareas y materias universitarias, diseñada para organizar entregas por asignatura, controlar estados de avance y administrar información académica por carrera y semestre.

---

## Características principales

* **Gestión de tareas:** Creación, edición, eliminación, filtrado por materia y cambio de estado (`PENDIENTE` / `COMPLETADA`) con fechas relativas (Day.js) e indicador visual para entregas próximas o vencidas.
* **Detalle de tarea:** Al pulsar una tarjeta se abre una vista de solo lectura con todos los datos de la tarea, desde la que se puede pasar a editarla.
* **Buscador rápido:** Búsqueda instantánea con *debounce* desde la barra lateral para localizar y abrir tareas desde cualquier vista.
* **Vista de materias:** Visualización de asignaturas asociadas al grupo académico del estudiante, más sus materias personales, que puede crear, editar y eliminar.
* **Panel de administrador:** CRUD de materias (con asignación a grupos), carreras y grupos, protegido por inicio de sesión con rol `ADMIN`.
* **Autenticación y roles:** Registro e inicio de sesión basados en sesiones PHP (`USER` y `ADMIN`), validación de formularios en cliente/servidor y control de acceso por rol.
* **Perfil y configuración:** Edición de datos personales/académicos (carrera y semestre) y selector persistente de tema claro/oscuro (`localStorage`).
* **Interfaz adaptable:** Barra lateral colapsable en escritorio, menú responsivo en móvil y arquitectura modular con Web Components nativos (`<sidebar-component>`, `<task-dialog>`, `<task-details>`).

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
│   ├── careers.html            # Carreras (solo ADMIN)
│   ├── groups.html             # Grupos (solo ADMIN)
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
│   ├── config.example.php      # Plantilla de config.php (datos de la base de datos)
│   ├── db.php                  # Conexión PDO a MySQL
│   ├── auth.php                # Control de sesión y autorización por rol
│   ├── helpers.php             # Lectura de JSON y respuestas HTTP estandarizadas
│   ├── login.php               # Autenticación de usuarios
│   ├── logout.php              # Cierre de sesión
│   ├── session.php             # Verificación de sesión activa
│   ├── tasks.php               # CRUD y búsqueda de tareas
│   ├── subjects.php            # CRUD de materias (solo ADMIN para escritura)
│   ├── careers.php             # CRUD de carreras (solo ADMIN para escritura)
│   ├── groups.php              # CRUD de grupos/semestres (solo ADMIN para escritura)
│   ├── register.php            # Registro de alumnos
│   └── profile.php             # Edición del perfil
├── database/
│   └── unitasks.sql            # Estructura, triggers y datos iniciales de la base de datos
├── docs/
│   ├── manual-usuario.md       # Manual de usuario
│   ├── manual-usuario.pdf      # Manual de usuario para imprimir
│   └── img/                    # Capturas del manual
└── assets/
    ├── icons/                  # Íconos SVG de interfaz y estados
    └── img/                    # Logotipo e imágenes de la aplicación
```

---

## Manual de usuario

El uso del sitio y del panel de administrador se explica paso a paso en el [manual de usuario](docs/manual-usuario.md) (también en [PDF](docs/manual-usuario.pdf)).

---

## Instalación local (XAMPP)

1. Clona el repositorio dentro de `C:\xampp\htdocs`.
2. En la carpeta del proyecto ejecuta `npm install` para descargar SweetAlert2, que usan las alertas.
3. Inicia **Apache** y **MySQL** desde el panel de XAMPP.
4. En phpMyAdmin crea una base de datos llamada `unitasks` (cotejamiento `utf8mb4_general_ci`) e importa `database/unitasks.sql`. El script crea las tablas, los triggers que validan las fechas de entrega y datos de ejemplo: carreras, grupos, materias, alumnos y sus tareas.
5. Copia `api/config.example.php` como `api/config.php` y llénalo con los datos de tu base de datos. Por ejemplo:

   ```php
   <?php
   return [
       'host' => '127.0.0.1',   // with another port: '127.0.0.1;port=3308'
       'db'   => 'unitasks',
       'user' => 'root',
       'pass' => ''
   ];
   ```

   Este archivo no está en el repositorio (aparece en `.gitignore`) porque guarda la contraseña de la base de datos. Nunca lo subas a GitHub.
6. Crea el administrador. Primero genera el hash de su contraseña:

   ```text
   C:\xampp\php\php.exe -r "echo password_hash('TuContraseña', PASSWORD_DEFAULT);"
   ```

   Después, en la pestaña **SQL** de phpMyAdmin, ejecuta lo siguiente pegando el hash que obtuviste:

   ```sql
   INSERT INTO users (name, email, password, role)
   VALUES ('Administrador', 'admin@uabcs.mx', 'HASH_GENERADO', 'ADMIN');
   ```

7. Abre `http://localhost/programacion-web-2026/` en el navegador. Los alumnos se registran desde la pestaña **Crear cuenta** con su correo `@alu.uabcs.mx`; para registrarse debe existir un grupo de su carrera y semestre.

### Cuentas de demostración

Los alumnos de ejemplo del script usan la contraseña `Demo1234`. La cuenta con más datos es `dramirez_24@alu.uabcs.mx` (IDS · 5.º semestre). Estas cuentas son ficticias y no tienen permisos de administrador; la contraseña del administrador es la que elegiste en el paso 6 y no debe compartirse.

### Publicación en un servidor

Los pasos son los mismos que en local: crear la base de datos en el panel del servidor e importar `database/unitasks.sql`, subir los archivos del proyecto (incluida la carpeta `node_modules/sweetalert2`), crear `api/config.php` con el host, usuario, contraseña y nombre de base de datos que da el servidor, y crear el administrador. El servidor debe usar **MariaDB** (en MySQL 8 la palabra `groups` es reservada) y permitir **triggers**.

**Sitio publicado:** _pendiente_

---

## API

Todas las respuestas son JSON. Las rutas marcadas con sesión responden `401` sin una sesión activa, y las de administrador responden `403` si el usuario no tiene rol `ADMIN`.

| Endpoint | Métodos | Acceso |
|---|---|---|
| `api/login.php` | `POST` | Público |
| `api/register.php` | `POST` | Público (crear un `ADMIN` requiere sesión de administrador) |
| `api/logout.php` | `POST` | Público |
| `api/session.php` | `GET` | Sesión |
| `api/profile.php` | `PUT` | Sesión |
| `api/tasks.php` | `GET` (`?id=`, `?search=`), `POST`, `PUT ?id=`, `DELETE ?id=` | Sesión; cada alumno solo ve sus tareas |
| `api/subjects.php` | `GET` (`?search=`), `POST`, `PUT ?id=`, `DELETE ?id=` | Sesión; el alumno solo edita sus materias personales |
| `api/careers.php` | `GET` (`?id=`, `?search=`), `POST`, `PUT ?id=`, `DELETE ?id=` | `GET` público; escritura solo `ADMIN` |
| `api/groups.php` | `GET` (`?id=`, `?search=`), `POST`, `PUT ?id=`, `DELETE ?id=` | `GET` público; escritura solo `ADMIN` |

Las peticiones de ejemplo de cada endpoint están en `pruebas.http` (extensión REST Client de VS Code).

---

## Equipo

* Alexa Gavarain Vizcarra
* Jorge Alejandro Mercado Guzmán

Proyecto final de **Programación Web**, impartida por la MTI Brenda Lara, Universidad Autónoma de Baja California Sur.