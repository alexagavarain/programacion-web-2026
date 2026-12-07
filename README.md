# UniTasks

Aplicación web para la gestión académica de tareas y materias universitarias, diseñada para organizar entregas por asignatura, controlar estados de avance y administrar información académica por carrera y semestre.

---

## Descripción del problema y alcance

Los alumnos de la UABCS llevan varias materias a la vez y cada profesor deja entregas con fechas distintas. Esas fechas suelen quedar repartidas entre libretas, chats y plataformas, por lo que es fácil olvidar una entrega o confundir de qué materia es.

UniTasks reúne en un solo lugar las tareas de cada alumno, agrupadas por las materias de su carrera y semestre.

**Alcance del sistema:**

* El alumno se registra con su correo institucional (`@alu.uabcs.mx`), elige carrera y semestre, y el sistema le asigna su grupo con las materias del plan.
* El alumno crea, edita, busca, completa y elimina sus tareas. No puede poner una fecha de entrega que ya pasó, y las tareas eliminadas se guardan en una papelera (`deleted_tasks`) como registro.
* El alumno puede agregar materias personales (por ejemplo, un curso extra) además de las de su grupo.
* El administrador mantiene el catálogo: carreras, grupos (carrera + semestre) y materias, y decide qué materias tiene cada grupo.
* Fuera del alcance: calificaciones, avisos por correo, recuperación de contraseña y tareas compartidas entre alumnos.

---

## Características principales

* **Gestión de tareas:** Creación, edición, eliminación, filtrado por materia y cambio de estado (`PENDIENTE` / `COMPLETADA`) con fechas relativas (Day.js) e indicador visual para entregas próximas o vencidas.
* **Detalle de tarea:** Al pulsar una tarjeta se abre una vista de solo lectura con todos los datos de la tarea, desde la que se puede pasar a editarla.
* **Buscador rápido:** Búsqueda instantánea con *debounce* desde la barra lateral del alumno para localizar y abrir tareas desde cualquier vista.
* **Vista de materias:** Visualización de asignaturas asociadas al grupo académico del estudiante, más sus materias personales, que puede crear, editar y eliminar.
* **Panel de administrador:** CRUD de materias (con asignación a grupos), carreras y grupos, protegido por inicio de sesión con rol `ADMIN`.
* **Autenticación y roles:** Registro e inicio de sesión basados en sesiones PHP (`USER` y `ADMIN`), validación de formularios en cliente/servidor y control de acceso por rol.
* **Perfil y configuración:** Edición de datos personales/académicos (carrera y semestre) y selector persistente de tema claro/oscuro (`localStorage`).
* **Interfaz adaptable:** Barra lateral colapsable en escritorio, menú responsivo en móvil y arquitectura modular con Web Components nativos (`<sidebar-component>`, `<task-dialog>`, `<task-details>`).

---

## Tecnologías utilizadas

* **Frontend:** HTML5, CSS3 (metodología BEM + utilidades Tailwind CSS), JavaScript ES6+ modular, Web Components, Day.js (`es`, `relativeTime`, `calendar`) y SweetAlert2, ambos cargados desde CDN.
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
│   ├── tasks.php               # CRUD y búsqueda de tareas (lee v_user_tasks, elimina con sp_delete_task)
│   ├── subjects.php            # CRUD de materias (solo ADMIN para escritura)
│   ├── careers.php             # CRUD de carreras (solo ADMIN para escritura)
│   ├── groups.php              # CRUD de grupos/semestres (solo ADMIN para escritura)
│   ├── register.php            # Registro de alumnos (llama a sp_register)
│   └── profile.php             # Edición del perfil
├── database/
│   ├── unitasks_db.sql         # Base de datos completa: tablas, datos, procedimientos, triggers, vistas y usuarios
│   └── pruebas_unitasks.sql    # Pruebas de las restricciones y objetos de la base de datos
├── docs/
│   ├── manual-usuario.md       # Manual de usuario
│   ├── manual-usuario.pdf      # Manual de usuario para imprimir
│   └── img/                    # Capturas del manual y DER (DER_unitasks_db.png)
├── .env.example                # Variables de conexión que se copian en api/config.php
└── assets/
    ├── icons/                  # Íconos SVG de interfaz y estados
    └── img/                    # Logotipo e imágenes de la aplicación
```

---

## Base de datos

El script [`database/unitasks_db.sql`](database/unitasks_db.sql) crea la base de datos `unitasks_db` completa. Se puede volver a ejecutar: borra y crea de nuevo la base de datos y sus usuarios.

### Diagrama Entidad-Relación

![DER de unitasks_db](docs/img/DER_unitasks_db.png)

* El diagrama muestra solo las tablas; las vistas no aparecen porque no guardan datos.
* `deleted_tasks` no tiene llaves foráneas a propósito: es la papelera de tareas eliminadas y debe conservar el registro aunque después se borre el alumno o la materia.

### Objetos de la base de datos

**8 tablas:** `careers`, `groups`, `subjects`, `group_subjects`, `users`, `user_subjects`, `tasks` y `deleted_tasks`.

* `groups` está entre comillas invertidas (`` `groups` ``) en todo el SQL porque es palabra reservada en MySQL 8.
* Restricciones de integridad: llaves foráneas, `UNIQUE` (nombre de carrera, correo, grupo por carrera y semestre) y `CHECK` (semestre del 1 al 9 y correo `@uabcs.mx` o `@alu.uabcs.mx`).

**4 vistas** (la aplicación las consulta directamente):

| Vista | Qué une | La usa |
|---|---|---|
| `v_user_tasks` | `tasks` + `subjects` (tareas con el nombre y color de su materia) | `api/tasks.php` (`GET`) |
| `v_user_subjects` | `user_subjects` + `subjects` (materias personales del alumno) | `api/subjects.php` (`GET` del alumno) |
| `v_user_group_subjects` | `users` + `group_subjects` + `subjects` (materias del grupo del alumno) | `api/subjects.php` (`GET` del alumno) |
| `v_user_profile` | `users` + `groups` + `careers` (perfil sin contraseña, con carrera y semestre) | `api/login.php`, `api/register.php` y `api/profile.php` |

**2 procedimientos almacenados:**

* `sp_register(name, last_name, email, password_hash, career_id, semester, role, OUT u_id)`: busca el grupo de la carrera y el semestre, inserta al usuario y devuelve su id en el parámetro de salida. Si el grupo no existe lanza `SIGNAL SQLSTATE '45000'`. Lo llama `api/register.php`.
* `sp_delete_task(t_id, t_user_id)`: copia la tarea a `deleted_tasks` y la borra de `tasks`. Si la tarea no existe o es de otro alumno lanza `SIGNAL SQLSTATE '45000'`. Lo llama `api/tasks.php` (`DELETE`).

**2 triggers:**

* `trg_tasks_before_insert`: rechaza una tarea nueva con fecha y hora de entrega anteriores al momento actual.
* `trg_tasks_before_update`: hace lo mismo al editar, pero solo si cambió la fecha o la hora. Así una tarea vencida todavía se puede marcar como completada.

**Transacción:** `sp_delete_task` trabaja con `START TRANSACTION`, `COMMIT` y `ROLLBACK` sobre dos tablas (`tasks` y `deleted_tasks`). Si algo falla, el `EXIT HANDLER` hace `ROLLBACK` y la tarea no se borra ni queda a medias en la papelera. `sp_register` también guarda al usuario dentro de una transacción.

**2 usuarios de MySQL (mínimo privilegio):**

* `unitasks_user`: es el que usa la aplicación web. Solo tiene `SELECT`, `INSERT`, `UPDATE` y `DELETE` sobre las tablas, `SELECT` sobre `deleted_tasks` y las vistas, y `EXECUTE` sobre los dos procedimientos. No tiene permisos DDL (`CREATE`, `ALTER`, `DROP`, `GRANT`).
* `unitasks_admin`: tiene todos los permisos sobre `unitasks_db` y se usa solo para cambios de estructura (DDL) durante el despliegue.

### Seguridad

* **Contraseñas:** PHP las guarda con `password_hash()` (bcrypt) y las comprueba con `password_verify()`; nunca se guardan en texto plano. `api/register.php` exige de 8 a 72 bytes, porque bcrypt solo usa los primeros 72.
* **Cifrado de datos sensibles:** no aplica. La aplicación no guarda datos confidenciales además de la contraseña (no hay CURP, tarjetas ni datos médicos).
* **Consultas parametrizadas:** todas las consultas usan PDO con sentencias preparadas y parámetros con nombre.
* **Conexión limitada:** la aplicación se conecta con `unitasks_user`, nunca con `root`. Las credenciales están en `api/config.php`, que no se sube a Git.

### Demostración: DDL bloqueado para el usuario de la aplicación

Conéctate como `unitasks_user` (contraseña `userpass123`), desde la consola de XAMPP o desde una conexión nueva en MySQL Workbench:

```text
C:\xampp\mysql\bin\mysql.exe -u unitasks_user -p unitasks_db
```

E intenta borrar una tabla:

```sql
DROP TABLE tasks;
```

El servidor lo rechaza con el error **1142** (`DROP command denied to user 'unitasks_user'@'localhost' for table ...`), porque ese usuario no tiene permisos DDL. Lo mismo pasa con `CREATE`, `ALTER` y `GRANT`.

### Pruebas de la base de datos

[`database/pruebas_unitasks.sql`](database/pruebas_unitasks.sql) intenta romper las reglas de la base de datos y al final muestra una tabla con `OK` o `FALLO` por cada prueba.

1. Ejecútalo como `root` sobre una base de datos recién importada (los conteos esperados dependen de los datos iniciales).
2. En MySQL Workbench activa la opción para que el script siga después de un error (botón *Toggle whether execution of SQL script should continue after failed statements* del editor). Desde la consola usa `--force`:

   ```text
   C:\xampp\mysql\bin\mysql.exe -u root -p --force < database\pruebas_unitasks.sql
   ```

3. Los errores en rojo son esperados: son los intentos que la base de datos debe rechazar. Revisa que la tabla final diga `OK` en todas las filas.
4. Las pruebas borran y crean registros, así que al terminar vuelve a importar `database/unitasks_db.sql`.

---

## Manual de usuario

El uso del sitio y del panel de administrador se explica paso a paso en el [manual de usuario](docs/manual-usuario.md) (también en [PDF](docs/manual-usuario.pdf)).

---

## Instalación local (XAMPP)

1. Clona el repositorio dentro de `C:\xampp\htdocs`.
2. Inicia **Apache** y **MySQL** desde el panel de XAMPP.
3. Entra a phpMyAdmin como `root` (el administrador de MySQL), abre la pestaña **Importar** y elige `database/unitasks_db.sql`. No hace falta crear la base de datos antes: el script crea `unitasks_db` con sus tablas, datos de ejemplo, procedimientos, triggers y vistas, y también los usuarios `unitasks_user` y `unitasks_admin`.
4. Copia `api/config.example.php` como `api/config.php` y escribe la contraseña del usuario limitado (`userpass123`, la que crea el script). Las mismas variables están listadas en `.env.example`:

   ```php
   <?php
   return [
       'host' => 'localhost',       // another port: '127.0.0.1;port=3308'
       'db'   => 'unitasks_db',
       'user' => 'unitasks_user',   // limited user created by database/unitasks_db.sql, never root
       'pass' => 'userpass123',
   ];
   ```

   Este archivo no está en el repositorio (aparece en `.gitignore`) porque guarda la contraseña de la base de datos. Nunca lo subas a GitHub.
5. Abre `http://localhost/programacion-web-2026/` en el navegador. Los alumnos se registran desde la pestaña **Crear cuenta** con su correo `@alu.uabcs.mx`; para registrarse debe existir un grupo de su carrera y semestre.

### Instalación con MySQL Workbench

1. Conéctate al servidor con el usuario `root`.
2. Abre `database/unitasks_db.sql` con **File > Open SQL Script** y ejecuta todo el script (botón del rayo).
3. Sigue los pasos 4 y 5 de la instalación con XAMPP. Si tu MySQL usa otro puerto, ponlo en `host`, por ejemplo `'127.0.0.1;port=3306'`.

### Cuentas de demostración

Todas las cuentas de ejemplo del script usan la contraseña `Demo1234`:

| Cuenta | Rol |
|---|---|
| `admin@uabcs.mx` | Administrador |
| `dramirez_24@alu.uabcs.mx` | Alumno de IDS · 5.º semestre, la cuenta con más tareas |

Estas cuentas son ficticias y solo sirven para probar el sistema en local. En un servidor público cambia la contraseña del administrador.

### Publicación en un servidor

Los pasos son los mismos que en local: importar `database/unitasks_db.sql` con el usuario administrador del servidor, subir los archivos del proyecto y crear `api/config.php` con el host, el usuario limitado, su contraseña y el nombre de la base de datos. El servidor debe permitir **procedimientos almacenados**, **triggers** y **vistas**. Si el hosting no deja crear usuarios con `CREATE USER`, crea el usuario de la aplicación desde su panel con solo los permisos `SELECT`, `INSERT`, `UPDATE`, `DELETE` y `EXECUTE`.

**Sitio publicado:** _pendiente_

---

## API

Todas las respuestas son JSON. Las rutas marcadas con sesión responden `401` sin una sesión activa, y las de administrador responden `403` si el usuario no tiene rol `ADMIN`.

| Endpoint | Métodos | Acceso |
|---|---|---|
| `api/login.php` | `POST` | Público |
| `api/register.php` | `POST` | Público (crear un `ADMIN` requiere sesión de administrador); `409` si el correo ya existe, `422` si no es institucional |
| `api/logout.php` | `POST` | Público |
| `api/session.php` | `GET` | Sesión |
| `api/profile.php` | `PUT` | Sesión |
| `api/tasks.php` | `GET` (`?id=`, `?search=`), `POST`, `PUT ?id=`, `DELETE ?id=` | Sesión; cada alumno solo ve sus tareas |
| `api/subjects.php` | `GET` (`?id=`, `?search=`), `POST`, `PUT ?id=`, `DELETE ?id=` | Sesión; el alumno solo ve las materias de su grupo y las suyas, y solo edita sus materias personales |
| `api/careers.php` | `GET` (`?id=`, `?search=`), `POST`, `PUT ?id=`, `DELETE ?id=` | `GET` público; escritura solo `ADMIN` |
| `api/groups.php` | `GET` (`?id=`, `?search=`), `POST`, `PUT ?id=`, `DELETE ?id=` | `GET` público; escritura solo `ADMIN` |

Las peticiones de ejemplo de cada endpoint están en `pruebas.http` (extensión REST Client de VS Code).

---

## Equipo

* Alexa Gavarain Vizcarra
* Jorge Alejandro Mercado Guzmán

Proyecto final de **Programación Web**, impartida por la MTI Brenda Lara, y de **Base de Datos II**, Universidad Autónoma de Baja California Sur.