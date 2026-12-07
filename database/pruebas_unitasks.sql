-- PRUEBAS UNITASKS (ejecutar todo; los errores en rojo son ESPERADOS)
USE unitasks_db;

-- Deben FALLAR
INSERT INTO careers (name, abrev) VALUES ('Ingeniería en Desarrollo de Software', 'X');
INSERT INTO `groups` (career_id, semester) VALUES (2, 10);
INSERT INTO `groups` (career_id, semester) VALUES (1, 5);
DELETE FROM careers WHERE id = 1;
DELETE FROM subjects WHERE id = 1;
INSERT INTO users (name, last_name, email, password) VALUES ('X', 'Y', 'x@gmail.com', 'h');
INSERT INTO tasks (user_id, title, subject_id, due_date) VALUES (16, 'pasada', 1, '2026-12-01');

-- Debe FUNCIONAR, luego se simula que ya es enero de 2038
INSERT INTO tasks (id, user_id, title, subject_id, due_date, due_time) VALUES (100, 16, 'futura', 1, '2037-12-20', '10:00:00');
SET TIMESTAMP = UNIX_TIMESTAMP('2038-01-05 12:00:00');
UPDATE tasks SET status = 'COMPLETADA' WHERE id = 100;
UPDATE tasks SET due_date = '2037-12-25' WHERE id = 100;
SET TIMESTAMP = DEFAULT;

-- Procedimiento de borrado
CALL sp_delete_task(21, 16);
CALL sp_delete_task(31, 16);

-- Transacción de registro
CALL sp_register('Ana', 'López Pérez', 'alopez_24@alu.uabcs.mx', '$2y$12$hash', 1, 5, 'USER', @id);
CALL sp_register('B', 'C', 'bc@alu.uabcs.mx', 'h', 2, 9, 'USER', @x);
CALL sp_register('B', 'C', 'bc@hotmail.com', 'h', 1, 5, 'USER', @x);
RENAME TABLE deleted_tasks TO deleted_tasks_tmp;
CALL sp_delete_task(22, 16);
RENAME TABLE deleted_tasks_tmp TO deleted_tasks;

-- RESUMEN
SELECT 'Carrera duplicada rechazada' AS prueba, IF((SELECT COUNT(*) FROM careers) = 5, 'OK', 'FALLO') AS resultado
UNION ALL SELECT 'Semestre 10 y grupo duplicado rechazados', IF((SELECT COUNT(*) FROM `groups`) = 14, 'OK', 'FALLO')
UNION ALL SELECT 'No borra carrera con grupos', IF((SELECT COUNT(*) FROM careers WHERE id = 1) = 1, 'OK', 'FALLO')
UNION ALL SELECT 'No borra materia con tareas', IF((SELECT COUNT(*) FROM subjects WHERE id = 1) = 1, 'OK', 'FALLO')
UNION ALL SELECT 'Correo no UABCS rechazado', IF((SELECT COUNT(*) FROM users WHERE email = 'x@gmail.com') = 0, 'OK', 'FALLO')
UNION ALL SELECT 'Trigger: fecha pasada rechazada', IF((SELECT COUNT(*) FROM tasks WHERE title = 'pasada') = 0, 'OK', 'FALLO')
UNION ALL SELECT 'Trigger: tarea vencida si cambia estatus', IF((SELECT status FROM tasks WHERE id = 100) = 'COMPLETADA', 'OK', 'FALLO')
UNION ALL SELECT 'Trigger: tarea vencida no cambia a fecha pasada', IF((SELECT due_date FROM tasks WHERE id = 100) = '2037-12-20', 'OK', 'FALLO')
UNION ALL SELECT 'sp_delete_task borra y manda a papelera', IF((SELECT COUNT(*) FROM tasks WHERE id = 21) = 0 AND (SELECT COUNT(*) FROM deleted_tasks WHERE task_id = 21) = 1, 'OK', 'FALLO')
UNION ALL SELECT 'sp_delete_task no borra tarea ajena', IF((SELECT COUNT(*) FROM tasks WHERE id = 31) = 1 AND (SELECT COUNT(*) FROM deleted_tasks WHERE task_id = 31) = 0, 'OK', 'FALLO')
UNION ALL SELECT 'sp_register crea usuario y devuelve su id (OUT)', IF((SELECT id FROM users WHERE email = 'alopez_24@alu.uabcs.mx') = @id, 'OK', 'FALLO')
UNION ALL SELECT 'Usuario nuevo ve las 6 materias de su grupo', IF((SELECT COUNT(*) FROM v_user_group_subjects WHERE user_id = @id) = 6, 'OK', 'FALLO')
UNION ALL SELECT 'Usuario nuevo sin materias personales', IF((SELECT COUNT(*) FROM v_user_subjects WHERE user_id = @id) = 0, 'OK', 'FALLO')
UNION ALL SELECT 'sp_register rechaza grupo inexistente', IF((SELECT COUNT(*) FROM users WHERE email = 'bc@alu.uabcs.mx') = 0, 'OK', 'FALLO')
UNION ALL SELECT 'sp_register rechaza correo inválido', IF((SELECT COUNT(*) FROM users WHERE email = 'bc@hotmail.com') = 0, 'OK', 'FALLO')
UNION ALL SELECT 'Transacción sp_delete_task: si falla, no queda nada (ROLLBACK)', IF((SELECT COUNT(*) FROM tasks WHERE id = 22) = 1, 'OK', 'FALLO')
UNION ALL SELECT 'Vista v_user_tasks', IF((SELECT COUNT(*) FROM v_user_tasks WHERE user_id = 16) = 9, 'OK', 'FALLO')
UNION ALL SELECT 'Vista v_user_group_subjects', IF((SELECT COUNT(*) FROM v_user_group_subjects WHERE user_id = 16) = 6, 'OK', 'FALLO')
UNION ALL SELECT 'Vista v_user_profile (admin sin grupo)', IF((SELECT COUNT(*) FROM v_user_profile WHERE id = 1 AND role = 'ADMIN' AND career IS NULL) = 1, 'OK', 'FALLO');
