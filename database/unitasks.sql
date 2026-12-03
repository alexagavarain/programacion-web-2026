-- UniTasks: estructura de la base de datos y datos de ejemplo
-- Importar desde phpMyAdmin en una base de datos vacía (pestaña Importar).
-- Incluye carreras, grupos, materias, alumnos de ejemplo y sus tareas.
-- Los alumnos de ejemplo usan la contraseña Demo1234. El administrador se crea con el paso descrito en el README.

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `careers`
--

CREATE TABLE `careers` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `abrev` varchar(10) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `careers`
--

INSERT INTO `careers` (`id`, `name`, `abrev`) VALUES
(1, 'Ingeniería en Desarrollo de Software', 'IDS'),
(2, 'Ingeniería en Tecnologías Computacionales', 'ITC'),
(3, 'Ingeniería en Ciberseguridad', 'IC'),
(4, 'Ingeniería en Inteligencia Artificial', 'IIA'),
(5, 'Licenciatura en Administracion de Tecnologías de la Información', 'LATI');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `groups`
--

CREATE TABLE `groups` (
  `id` int(11) NOT NULL,
  `career_id` int(11) NOT NULL,
  `semester` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `groups`
--

INSERT INTO `groups` (`id`, `career_id`, `semester`) VALUES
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

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `group_subjects`
--

CREATE TABLE `group_subjects` (
  `id` int(11) NOT NULL,
  `group_id` int(11) NOT NULL,
  `subject_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `group_subjects`
--

INSERT INTO `group_subjects` (`id`, `group_id`, `subject_id`) VALUES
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

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `subjects`
--

CREATE TABLE `subjects` (
  `id` int(11) NOT NULL,
  `name` varchar(50) NOT NULL,
  `color` varchar(10) DEFAULT NULL,
  `professor` varchar(100) DEFAULT 'Profesor por asignar',
  `credits` int(11) DEFAULT NULL,
  `abrev` varchar(10) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `subjects`
--

INSERT INTO `subjects` (`id`, `name`, `color`, `professor`, `credits`, `abrev`) VALUES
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

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `tasks`
--

CREATE TABLE `tasks` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `title` varchar(100) NOT NULL,
  `description` varchar(500) DEFAULT NULL,
  `subject_id` int(11) NOT NULL CHECK (`subject_id` > 0),
  `due_date` date NOT NULL,
  `due_time` time DEFAULT NULL,
  `status` enum('PENDIENTE','COMPLETADA') DEFAULT 'PENDIENTE',
  `created` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `tasks`
--

INSERT INTO `tasks` (`id`, `user_id`, `title`, `description`, `subject_id`, `due_date`, `due_time`, `status`, `created`) VALUES
(21, 16, 'Diagramas UML y casos de uso', 'Entregar documento en PDF con diagramas de secuencia, clases y casos de uso del sistema POS.', 1, '2026-12-05', '23:59:00', 'PENDIENTE', '2026-12-03 03:54:59'),
(22, 16, 'Despliegue de API REST en servidor', 'Subir backend en PHP con PDO, configurar variables de conexión y probar endpoints CRUD.', 2, '2026-12-08', '18:00:00', 'PENDIENTE', '2026-12-03 03:54:59'),
(23, 16, 'Prototipo de alta fidelidad en Figma', 'Diseñar flujo completo de pantallas responsivas con modo claro y oscuro.', 3, '2026-12-10', '14:00:00', 'PENDIENTE', '2026-12-03 03:54:59'),
(24, 16, 'Analizador léxico con autómata finito', 'Implementar matriz de transición DFA y validación sintáctica de expresiones aritméticas.', 4, '2026-12-04', '20:00:00', 'COMPLETADA', '2026-12-03 03:54:59'),
(25, 16, 'Control de concurrencia y transacciones', 'Resolver ejercicios prácticos de bloqueos compartidos, exclusivos y niveles de aislamiento.', 5, '2026-12-12', '23:59:00', 'PENDIENTE', '2026-12-03 03:54:59'),
(26, 16, 'Ponchado de cableado estructurado T568B', 'Realizar práctica de laboratorio con cable UTP Cat 6 y verificar continuidad con tester.', 6, '2026-12-06', '13:00:00', 'COMPLETADA', '2026-12-03 03:54:59'),
(28, 16, 'Documentación de requisitos funcionales', 'Redactar matriz de trazabilidad y criterios de aceptación para el proyecto final.', 1, '2026-12-07', '23:59:00', 'PENDIENTE', '2026-12-03 03:54:59'),
(29, 16, 'Consultas avanzadas con JOIN y vistas', 'Crear vistas indexadas y procedimientos almacenados en MariaDB.', 5, '2026-12-09', '19:30:00', 'COMPLETADA', '2026-12-03 03:54:59'),
(30, 16, 'Subredes VLSM y direccionamiento IPv4', 'Calcular máscaras de subred y configurar enrutamiento estático en Packet Tracer.', 6, '2026-12-11', '17:00:00', 'PENDIENTE', '2026-12-03 03:54:59'),
(31, 17, 'Sistema de biblioteca con herencia y polimorfismo', 'Entregar repositorio en GitHub con pruebas unitarias básicas.', 9, '2026-12-14', '23:59:00', 'PENDIENTE', '2026-12-03 03:54:59'),
(32, 18, 'Ejercicios de clases y constructores', 'Completar los 10 problemas de la guía práctica de laboratorio.', 9, '2026-12-06', '21:00:00', 'COMPLETADA', '2026-12-03 03:54:59'),
(33, 19, 'Planificación de procesos Round Robin', 'Simular algoritmos de planificación de CPU y calcular tiempo promedio de espera.', 10, '2026-12-13', '16:00:00', 'PENDIENTE', '2026-12-03 03:54:59'),
(34, 21, 'Auditoría de vulnerabilidades OWASP Top 10', 'Identificar fallos de inyección SQL y XSS en aplicación de prueba.', 11, '2026-12-16', '23:59:00', 'PENDIENTE', '2026-12-03 03:54:59'),
(35, 22, 'Modelo de regresión lineal con Python', 'Entrenar modelo predictivo, evaluar métricas MSE y graficar resultados.', 12, '2026-12-18', '20:00:00', 'PENDIENTE', '2026-12-03 03:54:59');

--
-- Disparadores `tasks`
--
DELIMITER $$
CREATE TRIGGER `trg_tasks_before_insert` BEFORE INSERT ON `tasks` FOR EACH ROW BEGIN
    IF NEW.due_date < CURDATE() OR (NEW.due_date = CURDATE() AND NEW.due_time IS NOT NULL AND NEW.due_time < CURTIME()) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La fecha y hora de entrega no pueden ser anteriores al momento actual';
    END IF;
END
$$
DELIMITER ;
DELIMITER $$
CREATE TRIGGER `trg_tasks_before_update` BEFORE UPDATE ON `tasks` FOR EACH ROW BEGIN
    IF (NEW.due_date <> OLD.due_date
        OR NEW.due_time <> OLD.due_time
        OR (NEW.due_time IS NULL AND OLD.due_time IS NOT NULL)
        OR (NEW.due_time IS NOT NULL AND OLD.due_time IS NULL))
       AND (NEW.due_date < CURDATE() OR (NEW.due_date = CURDATE() AND NEW.due_time IS NOT NULL AND NEW.due_time < CURTIME())) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'La fecha y hora de entrega no pueden ser anteriores al momento actual';
    END IF;
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(50) NOT NULL,
  `last_name` varchar(100) DEFAULT NULL,
  `email` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `group_id` int(11) DEFAULT NULL,
  `role` enum('USER','ADMIN') DEFAULT 'USER'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Volcado de datos para la tabla `users`
--

INSERT INTO `users` (`id`, `name`, `last_name`, `email`, `password`, `group_id`, `role`) VALUES
(16, 'Diego', 'Ramírez Soto', 'dramirez_24@alu.uabcs.mx', '$2y$12$2f7diZ1Y9bp3YuGSe4iWMO2c345S4ZO0E9QKReJawzTY2.RkLA4My', 1, 'USER'),
(17, 'Valeria', 'Cota Mendoza', 'vcota_24@alu.uabcs.mx', '$2y$12$2f7diZ1Y9bp3YuGSe4iWMO2c345S4ZO0E9QKReJawzTY2.RkLA4My', 2, 'USER'),
(18, 'Sofía', 'Lucero Peralta', 'slucero_25@alu.uabcs.mx', '$2y$12$2f7diZ1Y9bp3YuGSe4iWMO2c345S4ZO0E9QKReJawzTY2.RkLA4My', 3, 'USER'),
(19, 'Sebastián', 'Navarro Ruiz', 'snavarro_23@alu.uabcs.mx', '$2y$12$2f7diZ1Y9bp3YuGSe4iWMO2c345S4ZO0E9QKReJawzTY2.RkLA4My', 4, 'USER'),
(20, 'Camila', 'Castro Domínguez', 'ccastro_24@alu.uabcs.mx', '$2y$12$2f7diZ1Y9bp3YuGSe4iWMO2c345S4ZO0E9QKReJawzTY2.RkLA4My', 8, 'USER'),
(21, 'Mateo', 'Ortiz Villalobos', 'mortiz_24@alu.uabcs.mx', '$2y$12$2f7diZ1Y9bp3YuGSe4iWMO2c345S4ZO0E9QKReJawzTY2.RkLA4My', 10, 'USER'),
(22, 'Renata', 'Félix Trasviña', 'rfelix_24@alu.uabcs.mx', '$2y$12$2f7diZ1Y9bp3YuGSe4iWMO2c345S4ZO0E9QKReJawzTY2.RkLA4My', 12, 'USER');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `user_subjects`
--

CREATE TABLE `user_subjects` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `subject_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `careers`
--
ALTER TABLE `careers`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `groups`
--
ALTER TABLE `groups`
  ADD PRIMARY KEY (`id`),
  ADD KEY `career_id` (`career_id`);

--
-- Indices de la tabla `group_subjects`
--
ALTER TABLE `group_subjects`
  ADD PRIMARY KEY (`id`),
  ADD KEY `group_id` (`group_id`),
  ADD KEY `subject_id` (`subject_id`);

--
-- Indices de la tabla `subjects`
--
ALTER TABLE `subjects`
  ADD PRIMARY KEY (`id`);

--
-- Indices de la tabla `tasks`
--
ALTER TABLE `tasks`
  ADD PRIMARY KEY (`id`),
  ADD KEY `subject_id` (`subject_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indices de la tabla `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `group_id` (`group_id`);

--
-- Indices de la tabla `user_subjects`
--
ALTER TABLE `user_subjects`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_subject` (`user_id`,`subject_id`),
  ADD KEY `subject_id` (`subject_id`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `careers`
--
ALTER TABLE `careers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT de la tabla `groups`
--
ALTER TABLE `groups`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT de la tabla `group_subjects`
--
ALTER TABLE `group_subjects`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- AUTO_INCREMENT de la tabla `subjects`
--
ALTER TABLE `subjects`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT de la tabla `tasks`
--
ALTER TABLE `tasks`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=36;

--
-- AUTO_INCREMENT de la tabla `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=24;

--
-- AUTO_INCREMENT de la tabla `user_subjects`
--
ALTER TABLE `user_subjects`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `groups`
--
ALTER TABLE `groups`
  ADD CONSTRAINT `groups_ibfk_1` FOREIGN KEY (`career_id`) REFERENCES `careers` (`id`);

--
-- Filtros para la tabla `group_subjects`
--
ALTER TABLE `group_subjects`
  ADD CONSTRAINT `group_subjects_ibfk_1` FOREIGN KEY (`group_id`) REFERENCES `groups` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `group_subjects_ibfk_2` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `tasks`
--
ALTER TABLE `tasks`
  ADD CONSTRAINT `tasks_ibfk_1` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`),
  ADD CONSTRAINT `tasks_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Filtros para la tabla `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `users_ibfk_1` FOREIGN KEY (`group_id`) REFERENCES `groups` (`id`) ON DELETE SET NULL;

--
-- Filtros para la tabla `user_subjects`
--
ALTER TABLE `user_subjects`
  ADD CONSTRAINT `user_subjects_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `user_subjects_ibfk_2` FOREIGN KEY (`subject_id`) REFERENCES `subjects` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
