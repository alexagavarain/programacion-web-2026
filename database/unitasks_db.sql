-- --------------------------------------------------------
-- UNITASKS DB
-- Alexa Gavarain Vizcarra
-- Jorge Alejandro Mercado Guzmán
-- --------------------------------------------------------

DROP DATABASE IF EXISTS unitasks_db;
CREATE DATABASE unitasks_db;
USE unitasks_db;


-- --------------------------------------------------------
-- TABLAS
-- --------------------------------------------------------

CREATE TABLE careers (
  id int NOT NULL PRIMARY KEY AUTO_INCREMENT,
  name varchar(100) NOT NULL UNIQUE,
  abrev varchar(10) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

CREATE TABLE `groups` (
  id int NOT NULL PRIMARY KEY AUTO_INCREMENT,
  career_id int NOT NULL,
  semester int NOT NULL,
  UNIQUE KEY uq_career_semester (career_id, semester),
  CONSTRAINT chk_semester_valid CHECK (semester BETWEEN 1 AND 9),
  FOREIGN KEY (career_id) REFERENCES careers(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

CREATE TABLE subjects (
  id int NOT NULL PRIMARY KEY AUTO_INCREMENT,
  name varchar(50) NOT NULL,
  color varchar(10) DEFAULT '#2563EB',
  professor varchar(100) DEFAULT 'Profesor por asignar',
  credits int DEFAULT NULL,
  abrev varchar(10) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

CREATE TABLE group_subjects (
  id int NOT NULL PRIMARY KEY AUTO_INCREMENT,
  group_id int NOT NULL,
  subject_id int NOT NULL,
  UNIQUE KEY uq_group_subject (group_id, subject_id),
  FOREIGN KEY (group_id) REFERENCES `groups`(id) ON DELETE CASCADE, 
  FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

CREATE TABLE users (
  id int NOT NULL PRIMARY KEY AUTO_INCREMENT,
  name varchar(50) NOT NULL,
  last_name varchar(100) NOT NULL,
  email varchar(50) NOT NULL UNIQUE,
  password varchar(255) NOT NULL,
  group_id int DEFAULT NULL,
  role enum('USER','ADMIN') DEFAULT 'USER',
  FOREIGN KEY (group_id) REFERENCES `groups`(id) ON DELETE SET NULL,
  CONSTRAINT chk_email_uabcs CHECK (email REGEXP '^[a-zA-Z0-9._%+-]+@(alu\\.)?uabcs\\.mx$')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

CREATE TABLE user_subjects (
  id int NOT NULL PRIMARY KEY AUTO_INCREMENT,
  user_id int NOT NULL,
  subject_id int NOT NULL,
  UNIQUE KEY uq_user_subject (user_id, subject_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

CREATE TABLE tasks (
  id int NOT NULL PRIMARY KEY AUTO_INCREMENT,
  user_id int NOT NULL,
  title varchar(100) NOT NULL,
  description varchar(500) DEFAULT NULL,
  subject_id int NOT NULL,
  due_date date NOT NULL,
  due_time time DEFAULT NULL,
  status enum('PENDIENTE','COMPLETADA') DEFAULT 'PENDIENTE',
  created timestamp NOT NULL DEFAULT current_timestamp(),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

CREATE TABLE deleted_tasks (
  id int NOT NULL PRIMARY KEY AUTO_INCREMENT,
  task_id int NOT NULL,
  user_id int NOT NULL,
  subject_id int NOT NULL,
  title varchar(100) NOT NULL,
  deleted_at timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- -----------------------------------------
-- DATOS INICIALES
-- --------------------------------------------------------

-- CAREERS
INSERT INTO careers (id, name, abrev) VALUES
(1, 'Ingeniería en Desarrollo de Software', 'IDS'),
(2, 'Ingeniería en Tecnologías Computacionales', 'ITC'),
(3, 'Ingeniería en Ciberseguridad', 'IC'),
(4, 'Ingeniería en Inteligencia Artificial', 'IIA'),
(5, 'Licenciatura en Administracion de Tecnologías de la Información', 'LATI');

-- GROUPS
INSERT INTO `groups` (id, career_id, semester) VALUES
(1, 1, 5),
(2, 1, 3),
(3, 1, 1),
(4, 1, 7),
(5, 1, 9),
(6, 2, 1),
(7, 2, 3),
(8, 2, 5),
(9, 3, 2),
(10, 3, 4),
(11, 4, 1),
(12, 4, 3),
(13, 5, 2),
(14, 5, 6);

-- SUBJECTS
INSERT INTO subjects (id, name, color, professor, credits, abrev) VALUES
(1, 'Ingeniería de Software', '#BE185D', 'Italia Estrada Cota', 30, 'IDS'),
(2, 'Programación Web', '#7C3AED', 'Brenda Lara Rubio', 23, 'PW'),
(3, 'Diseño de Interfaces', '#B95E1A', 'Israel Durán Encinas', 25, 'DIU'),
(4, 'Teoría de la Computación', '#40A471', 'Martin Agúndez Amador', 18, 'TC'),
(5, 'Base de Datos II', '#0A92B3', 'Jesús Zúñiga Arce', 32, 'BD2'),
(6, 'Redes I', '#0A92B3', 'Profesor por asignar', 33, 'RDS'),
(8, 'Estructura de Datos', '#2563EB', 'Carlos Alberto Méndez', 28, 'EDD'),
(9, 'Programación Orientada a Objetos', '#059669', 'Laura Patricia Cota', 30, 'POO'),
(10, 'Sistemas Operativos', '#D97706', 'Roberto Carlos Navarro', 26, 'SO'),
(11, 'Seguridad Informática', '#DC2626', 'Fernanda Morales Ruiz', 24, 'SI'),
(12, 'Aprendizaje Automático', '#4F46E5', 'Alejandro Soto Lucero', 32, 'ML'),
(13, 'Gestión de Proyectos TI', '#0891B2', 'Gabriela Torres León', 22, 'GPTI'),
(14, 'Arquitectura de Computadoras', '#9333EA', 'Héctor Manuel Castro', 25, 'ARQ');

-- GROUP_SUBJECTS
INSERT INTO group_subjects (id, group_id, subject_id) VALUES
(1, 1, 1),
(2, 1, 2),
(3, 1, 3),
(4, 1, 4),
(5, 1, 5),
(6, 1, 6),
(7, 2, 1),
(8, 2, 8),
(9, 2, 9),
(10, 3, 9),
(11, 4, 10),
(12, 4, 11),
(13, 6, 9),
(14, 7, 8),
(15, 8, 10),
(16, 10, 11),
(17, 12, 12),
(18, 14, 13);

-- USERS
INSERT INTO users (id, name, last_name, email, password, group_id, role) VALUES
(1, 'Administrador', 'UABCS', 'admin@uabcs.mx', '$2y$12$2f7diZ1Y9bp3YuGSe4iWMO2c345S4ZO0E9QKReJawzTY2.RkLA4My', NULL, 'ADMIN'),
(16, 'Diego', 'Ramírez Soto', 'dramirez_24@alu.uabcs.mx', '$2y$12$2f7diZ1Y9bp3YuGSe4iWMO2c345S4ZO0E9QKReJawzTY2.RkLA4My', 1, 'USER'),
(17, 'Valeria', 'Cota Mendoza', 'vcota_24@alu.uabcs.mx', '$2y$12$2f7diZ1Y9bp3YuGSe4iWMO2c345S4ZO0E9QKReJawzTY2.RkLA4My', 2, 'USER'),
(18, 'Sofía', 'Lucero Peralta', 'slucero_25@alu.uabcs.mx', '$2y$12$2f7diZ1Y9bp3YuGSe4iWMO2c345S4ZO0E9QKReJawzTY2.RkLA4My', 3, 'USER'),
(19, 'Sebastián', 'Navarro Ruiz', 'snavarro_23@alu.uabcs.mx', '$2y$12$2f7diZ1Y9bp3YuGSe4iWMO2c345S4ZO0E9QKReJawzTY2.RkLA4My', 4, 'USER'),
(20, 'Camila', 'Castro Domínguez', 'ccastro_24@alu.uabcs.mx', '$2y$12$2f7diZ1Y9bp3YuGSe4iWMO2c345S4ZO0E9QKReJawzTY2.RkLA4My', 8, 'USER'),
(21, 'Mateo', 'Ortiz Villalobos', 'mortiz_24@alu.uabcs.mx', '$2y$12$2f7diZ1Y9bp3YuGSe4iWMO2c345S4ZO0E9QKReJawzTY2.RkLA4My', 10, 'USER'),
(22, 'Renata', 'Félix Trasviña', 'rfelix_24@alu.uabcs.mx', '$2y$12$2f7diZ1Y9bp3YuGSe4iWMO2c345S4ZO0E9QKReJawzTY2.RkLA4My', 12, 'USER');

-- TASKS
INSERT INTO tasks (id, user_id, title, description, subject_id, due_date, due_time, status, created) VALUES
(21, 16, 'Diagramas UML y casos de uso', 'Entregar documento en PDF con diagramas de secuencia, clases y casos de uso del sistema POS.', 1, '2026-12-27', '23:59:00', 'PENDIENTE', '2026-12-03 03:54:59'),
(22, 16, 'Despliegue de API REST en servidor', 'Subir backend en PHP con PDO, configurar variables de conexión y probar endpoints CRUD.', 2, '2026-12-28', '18:00:00', 'PENDIENTE', '2026-12-03 03:54:59'),
(23, 16, 'Prototipo de alta fidelidad en Figma', 'Diseñar flujo completo de pantallas responsivas con modo claro y oscuro.', 3, '2026-12-10', '14:00:00', 'PENDIENTE', '2026-12-03 03:54:59'),
(24, 16, 'Analizador léxico con autómata finito', 'Implementar matriz de transición DFA y validación sintáctica de expresiones aritméticas.', 4, '2026-12-19', '20:00:00', 'COMPLETADA', '2026-12-03 03:54:59'),
(25, 16, 'Control de concurrencia y transacciones', 'Resolver ejercicios prácticos de bloqueos compartidos, exclusivos y niveles de aislamiento.', 5, '2026-12-12', '23:59:00', 'PENDIENTE', '2026-12-03 03:54:59'),
(26, 16, 'Ponchado de cableado estructurado T568B', 'Realizar práctica de laboratorio con cable UTP Cat 6 y verificar continuidad con tester.', 6, '2026-12-16', '23:59:00', 'COMPLETADA', '2026-12-03 03:54:59'),
(28, 16, 'Documentación de requisitos funcionales', 'Redactar matriz de trazabilidad y criterios de aceptación para el proyecto final.', 1, '2026-12-17', '23:59:00', 'PENDIENTE', '2026-12-03 03:54:59'),
(29, 16, 'Consultas avanzadas con JOIN y vistas', 'Crear vistas indexadas y procedimientos almacenados en MariaDB.', 5, '2026-12-19', '19:30:00', 'COMPLETADA', '2026-12-03 03:54:59'),
(30, 16, 'Subredes VLSM y direccionamiento IPv4', 'Calcular máscaras de subred y configurar enrutamiento estático en Packet Tracer.', 6, '2026-12-21', '17:00:00', 'PENDIENTE', '2026-12-03 03:54:59'),
(31, 17, 'Sistema de biblioteca con herencia y polimorfismo', 'Entregar repositorio en GitHub con pruebas unitarias básicas.', 9, '2026-12-24', '23:59:00', 'PENDIENTE', '2026-12-03 03:54:59'),
(32, 18, 'Ejercicios de clases y constructores', 'Completar los 10 problemas de la guía práctica de laboratorio.', 9, '2026-12-16', '23:59:00', 'COMPLETADA', '2026-12-03 03:54:59'),
(33, 19, 'Planificación de procesos Round Robin', 'Simular algoritmos de planificación de CPU y calcular tiempo promedio de espera.', 10, '2026-12-13', '16:00:00', 'PENDIENTE', '2026-12-03 03:54:59'),
(34, 21, 'Auditoría de vulnerabilidades OWASP Top 10', 'Identificar fallos de inyección SQL y XSS en aplicación de prueba.', 11, '2026-12-16', '23:59:00', 'PENDIENTE', '2026-12-03 03:54:59'),
(35, 22, 'Modelo de regresión lineal con Python', 'Entrenar modelo predictivo, evaluar métricas MSE y graficar resultados.', 12, '2026-12-18', '20:00:00', 'PENDIENTE', '2026-12-03 03:54:59');


-- --------------------------------------------------------
-- STORED PROCEDURES
-- --------------------------------------------------------

DELIMITER $$
CREATE PROCEDURE sp_delete_task (
	IN t_id int,
	IN t_user_id int
)
BEGIN
	DECLARE dt_title varchar(100);
	DECLARE dt_subject_id int;

	DECLARE EXIT HANDLER FOR SQLEXCEPTION
	BEGIN
		ROLLBACK;
		RESIGNAL;
	END;

	START TRANSACTION;

	SELECT title, subject_id INTO dt_title, dt_subject_id
	FROM tasks
	WHERE id = t_id AND user_id = t_user_id
	FOR UPDATE;

	IF dt_title IS NULL THEN
		SIGNAL SQLSTATE '45000'
		SET MESSAGE_TEXT = 'La tarea no existe o no pertenece al usuario';
	END IF;

	INSERT INTO deleted_tasks(task_id, user_id, subject_id, title, deleted_at)
	VALUES (t_id, t_user_id, dt_subject_id, dt_title, current_timestamp());
    
	DELETE FROM tasks WHERE id = t_id AND user_id = t_user_id;
    
	COMMIT;
END$$
DELIMITER ;


-- --------------------------------------------------------
-- TRIGGERS
-- --------------------------------------------------------

DELIMITER $$
CREATE TRIGGER trg_tasks_before_insert 
BEFORE INSERT ON tasks 
FOR EACH ROW 
BEGIN
    IF NEW.due_date < CURDATE() OR (NEW.due_date = CURDATE() AND NEW.due_time IS NOT NULL AND NEW.due_time < CURTIME()) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La fecha y hora de entrega no pueden ser anteriores al momento actual';
    END IF;
END$$

CREATE TRIGGER trg_tasks_before_update 
BEFORE UPDATE ON tasks 
FOR EACH ROW 
BEGIN
    IF (NEW.due_date <> OLD.due_date
        OR NEW.due_time <> OLD.due_time
        OR (NEW.due_time IS NULL AND OLD.due_time IS NOT NULL)
        OR (NEW.due_time IS NOT NULL AND OLD.due_time IS NULL))
       AND (NEW.due_date < CURDATE() OR (NEW.due_date = CURDATE() AND NEW.due_time IS NOT NULL AND NEW.due_time < CURTIME())) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La fecha y hora de entrega no pueden ser anteriores al momento actual';
    END IF;
END$$
DELIMITER ;


-- --------------------------------------------------------
-- TRANSACTION
-- --------------------------------------------------------

DELIMITER $$
CREATE PROCEDURE sp_register (
	IN u_name varchar(50),
    IN u_last_name varchar(100),
    IN u_email varchar (50),
    IN u_password_hash varchar (255),
    IN u_career_id int,
    IN u_semester int,
    IN u_role varchar(5),
    OUT u_id int
)
BEGIN
	DECLARE u_group_id int;

	DECLARE EXIT HANDLER FOR SQLEXCEPTION
		BEGIN
			ROLLBACK;
			RESIGNAL;
		END;

    SELECT `groups`.id INTO u_group_id
	FROM `groups`
	JOIN careers 
    ON `groups`.career_id = careers.id
	WHERE `groups`.career_id = u_career_id
	AND `groups`.semester = u_semester
	LIMIT 1;
    
    IF (u_group_id IS NULL) THEN
		BEGIN
			SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'El grupo seleccionado no existe';
        END;
	END IF;

    START TRANSACTION;
    
    INSERT INTO users (name, last_name, email, password, role, group_id) 
	VALUES (u_name, u_last_name, u_email, u_password_hash, u_role, u_group_id);

	SET u_id = LAST_INSERT_ID();
	
    COMMIT;
END$$ 
DELIMITER ;


-- --------------------------------------------------------
-- VISTAS
-- --------------------------------------------------------

CREATE VIEW v_user_tasks AS
SELECT 
	t.user_id, 
    t.id,
    t.title, 
    t.description, 
    t.subject_id AS subjectId,
    s.name AS subjectName, 
    s.color AS subjectColor,
    t.due_date AS dueDate, 
    t.due_time AS dueTime, 
    t.status, 
    t.created
FROM tasks t
JOIN subjects s
ON t.subject_id = s.id;

CREATE VIEW v_user_subjects AS
SELECT 
	us.user_id,
    s.id,
    s.name,
    s.color,
    s.professor,
    s.credits,
    s.abrev
FROM user_subjects us
JOIN subjects s
ON us.subject_id = s.id;

CREATE VIEW v_user_group_subjects AS
SELECT 
	u.id AS user_id,
    s.id,
    s.name,
    s.color,
    s.professor,
    s.credits,
    s.abrev
FROM users u
JOIN group_subjects gs
ON u.group_id = gs.group_id
JOIN subjects s
ON gs.subject_id = s.id;

CREATE VIEW v_user_profile AS
SELECT
	u.id,
    u.name,
    u.last_name,
    u.email,
    u.role,
    u.group_id,
    g.career_id,
    c.name AS career,
    g.semester
FROM users u
LEFT JOIN `groups` g
ON u.group_id = g.id
LEFT JOIN careers c
ON g.career_id = c.id;


-- --------------------------------------------------------
-- USUARIOS
-- --------------------------------------------------------

DROP USER IF EXISTS 'unitasks_user'@'localhost';
DROP USER IF EXISTS 'unitasks_admin'@'localhost';

CREATE USER 'unitasks_user'@'localhost' IDENTIFIED BY 'userpass123';
CREATE USER 'unitasks_admin'@'localhost' IDENTIFIED BY 'adminpass321';

-- PERMISOS USER
GRANT SELECT, INSERT, UPDATE, DELETE ON unitasks_db.users TO 'unitasks_user'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON unitasks_db.tasks TO 'unitasks_user'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON unitasks_db.subjects TO 'unitasks_user'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON unitasks_db.careers TO 'unitasks_user'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON unitasks_db.`groups` TO 'unitasks_user'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON unitasks_db.group_subjects TO 'unitasks_user'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE ON unitasks_db.user_subjects TO 'unitasks_user'@'localhost';
GRANT SELECT ON unitasks_db.deleted_tasks TO 'unitasks_user'@'localhost';

GRANT SELECT ON unitasks_db.v_user_tasks TO 'unitasks_user'@'localhost';
GRANT SELECT ON unitasks_db.v_user_subjects TO 'unitasks_user'@'localhost';
GRANT SELECT ON unitasks_db.v_user_group_subjects TO 'unitasks_user'@'localhost';
GRANT SELECT ON unitasks_db.v_user_profile TO 'unitasks_user'@'localhost';

GRANT EXECUTE ON PROCEDURE unitasks_db.sp_register TO 'unitasks_user'@'localhost';
GRANT EXECUTE ON PROCEDURE unitasks_db.sp_delete_task TO 'unitasks_user'@'localhost';

-- PERMISOS ADMIN
GRANT ALL PRIVILEGES ON unitasks_db.* TO 'unitasks_admin'@'localhost';

FLUSH PRIVILEGES;