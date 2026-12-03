<?php
require_once __DIR__ . '/helpers.php';
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/db.php';

$user = loginAccess();
$userId = $user['id'];

function validateTask(array $input): array {
    $title = trim($input['title'] ?? '');
    $description = trim($input['description'] ?? '');
    $subjectId = (int) ($input['subjectId'] ?? 0);
    $dueDate = trim($input['dueDate'] ?? '');
    $dueTime = trim($input['dueTime'] ?? '');
    $status = $input['status'] ?? 'PENDIENTE';

    if ($title === '') {
        response(['error' => 'El título es obligatorio'], 422);
    }

    if (strlen($title) > 100) {
        response(['error' => 'El título no puede tener más de 100 caracteres'], 422);
    }

    if (strlen($title) < 3) {
        response(['error' => 'El título debe contener al menos 3 letras'], 422);
    }

    if ($subjectId <= 0) {
        response(['error' => 'Debes seleccionar una materia'], 422);
    }

    if ($description !== '' && strlen($description) > 500) {
        response(['error' => 'La descripción no puede tener más de 500 caracteres'], 422);
    }

    if (!in_array($status, ['PENDIENTE', 'COMPLETADA'], true)) {
        response(['error' => 'El estado debe ser "PENDIENTE" o "COMPLETADA"'], 422);
    }

    if ($dueDate === '') {
        response(['error' => 'La fecha es obligatoria'], 422);
    }

    return [$title, $description, $subjectId, $dueDate, $dueTime !== '' ? $dueTime : null, $status];
}

try {
    $pdo = connect();
    $method = $_SERVER['REQUEST_METHOD'];
    $id = isset($_GET['id']) ? (int) $_GET['id'] : null;

    switch ($method) {
        case 'GET':
            if (isset($_GET['id'])) {
                $stmt = $pdo->prepare(
                    'SELECT id, user_id AS userId, title, description, subject_id AS subjectId, due_date AS dueDate, due_time AS dueTime, status
                     FROM tasks
                     WHERE id = :id AND user_id = :userId'
                );

                $stmt->execute([
                    'id'     => $id,
                    'userId' => $userId
                ]);
                $task = $stmt->fetch();

                if (!$task) {
                    response(['error' => 'Tarea no encontrada'], 404);
                }
                response($task);
            }

            $search = trim($_GET['search'] ?? '');
            $stmt = $pdo->prepare(
                'SELECT id, user_id AS userId, title, description, subject_id AS subjectId, due_date AS dueDate, due_time AS dueTime, status
                 FROM tasks
                 WHERE user_id = :userId AND title LIKE :search
                 ORDER BY created DESC'
            );
            $stmt->execute([
                'userId' => $userId,
                'search' => "%$search%"
            ]);

            response($stmt->fetchAll());
            break;

        case 'POST':
            [$title, $description, $subjectId, $dueDate, $dueTime, $status] = validateTask(readJson());

            $stmt = $pdo->prepare(
                'INSERT INTO tasks (user_id, title, description, subject_id, due_date, due_time, status)
                 VALUES (:userId, :title, :description, :subjectId, :dueDate, :dueTime, :status)'
            );
            $stmt->execute([
                'userId'      => $userId,
                'title'       => $title,
                'description' => $description,
                'subjectId'   => $subjectId,
                'dueDate'     => $dueDate,
                'dueTime'     => $dueTime,
                'status'      => $status
            ]);

            response([
                'id'          => (int) $pdo->lastInsertId(),
                'userId'      => $userId,
                'title'       => $title,
                'description' => $description,
                'subjectId'   => $subjectId,
                'dueDate'     => $dueDate,
                'dueTime'     => $dueTime,
                'status'      => $status
            ], 201);
            break;

        case 'PUT':
            if ($id === null) {
                response(['error' => 'Ingrese un id'], 400);
            }

            [$title, $description, $subjectId, $dueDate, $dueTime, $status] = validateTask(readJson());

            $exists = $pdo->prepare('SELECT id FROM tasks WHERE id = :id AND user_id = :userId');
            $exists->execute([
                'id'     => $id,
                'userId' => $userId
            ]);

            if (!$exists->fetch()) {
                response(['error' => 'No se encontró la tarea'], 404);
            }

            $stmt = $pdo->prepare(
                'UPDATE tasks
                 SET title = :title, description = :description, subject_id = :subjectId, due_date = :dueDate, due_time = :dueTime, status = :status
                 WHERE id = :id AND user_id = :userId'
            );

            $stmt->execute([
                'id'          => $id,
                'userId'      => $userId,
                'title'       => $title,
                'description' => $description,
                'subjectId'   => $subjectId,
                'dueDate'     => $dueDate,
                'dueTime'     => $dueTime,
                'status'      => $status
            ]);

            response([
                'id'          => $id,
                'userId'      => $userId,
                'title'       => $title,
                'description' => $description,
                'subjectId'   => $subjectId,
                'dueDate'     => $dueDate,
                'dueTime'     => $dueTime,
                'status'      => $status
            ]);
            break;

        case 'DELETE':
            if ($id === null) {
                response(['error' => 'Ingrese un id'], 400);
            }

            try {
                $stmt = $pdo->prepare('DELETE FROM tasks WHERE id = :id AND user_id = :userId');
                $stmt->execute([
                    'id'     => $id,
                    'userId' => $userId
                ]);
            } catch (PDOException $e) {
                if ($e->getCode() === '23000') {
                    response(['error' => 'La tarea no se puede eliminar'], 409);
                }
                throw $e;
            }

            if ($stmt->rowCount() === 0) {
                response(['error' => 'No se encontró la tarea'], 404);
            }

            http_response_code(204);
            exit;

        default:
            response(['error' => 'Método no permitido'], 405);
    }
} catch (PDOException $e) {
    if ($e->getCode() === '45000') {
        response(['error' => $e->errorInfo[2] ?? 'La fecha de entrega no puede ser anterior a la actual'], 422);
    }
    response(['error' => 'Ocurrió un error'], 500);
}