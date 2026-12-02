<?php
require_once __DIR__ . '/helpers.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/auth.php';


function validateSubject(array $input): array
{
    $name = trim($input['name'] ?? '');
    $color = trim($input['color'] ?? '');
    $abrev = trim($input['abrev'] ?? '');
    $professor = trim($input['professor'] ?? '');
    $credits = trim($input['credits'] ?? '');

    if ($name === '') {
        response(['error' => 'El nombre de la materia es obligatorio'], 422);
    }

    if (strlen($name) > 50) {
        response(['error' => 'El nombre de la materia no puede tener más de 50 caracteres'], 422);
    }

    if (strlen($color) > 10) {
        response(['error' => 'El color no puede tener más de 10 caracteres'], 422);
    }

    if (strlen($abrev) > 10) {
        response(['error' => 'La abreviatura no puede tener más de 10 caracteres'], 422);
    }

    if (strlen($professor) > 50) {
        response(['error' => 'El nombre del profesor no puede tener más de 50 caracteres'], 422);
    }

    if ($credits !== '' && (!is_numeric($credits) || (int) $credits < 0)) {
        response(['error' => 'Los créditos deben ser un número entero no negativo'], 422);
    }

    return [$name, $color !== '' ? $color : null, $abrev !== '' ? $abrev : null, $professor !== '' ? $professor : null, $credits !== '' ? (int) $credits : null]; // an empty color is saved as NULL
}


try {
    $pdo = connect();
    $method = $_SERVER['REQUEST_METHOD'];
    $id = isset($_GET['id']) ? (int) $_GET['id'] : null;
    $user = loginAccess();
    $groupId = isset($user['group_id']) ? (int) $user['group_id'] : -1;

    if ($method === 'POST' || $method === 'PUT' || $method === 'DELETE') {
        requireAdmin();
    }

    switch ($method) {
        case 'GET':
            if ($id !== null) {
                $stmt = $pdo->prepare('SELECT id, name, color, professor, credits, abrev FROM subjects WHERE id = :id');
                $stmt->execute(['id' => $id]);
                $subject = $stmt->fetch();

                if (!$subject) {
                    response(['error' => 'Materia no encontrada'], 404);
                }
                response($subject);
            }

            $search = trim($_GET['search'] ?? '');

            //traer todas las materias si el usuario no tiene grupo asignado, de lo contrario traer solo las materias del grupo del usuario
            if ($groupId === -1) {
                $stmt = $pdo->prepare('SELECT subjects.id, subjects.name, subjects.color, subjects.professor, subjects.credits, subjects.abrev FROM subjects JOIN group_subjects ON group_subjects.subject_id = subjects.id WHERE name LIKE :search ORDER BY subjects.id');
                $stmt->execute(['search' => "%$search%"]);
                response($stmt->fetchAll());
            } else {
                $stmt = $pdo->prepare('SELECT subjects.id, subjects.name, subjects.color, subjects.professor, subjects.credits, subjects.abrev FROM subjects JOIN group_subjects ON group_subjects.subject_id = subjects.id WHERE name LIKE :search AND group_id = :group_id ORDER BY subjects.id');
                $stmt->execute([
                    'search' => "%$search%",
                    'group_id' => $groupId
                ]);
            }

            response($stmt->fetchAll());
            break;

        case 'POST':
            [$name, $color, $abrev, $professor, $credits] = validateSubject(readJson());

            $stmt = $pdo->prepare('INSERT INTO subjects (name, color, abrev, professor, credits) VALUES (:name, :color, :abrev, :professor, :credits)');
            
            $stmt->execute([
                'name' => $name, 
                'color' => $color,
                'abrev' => $abrev,
                'professor' => $professor,
                'credits' => $credits
            ]);

            response([
                'id' => (int) $pdo->lastInsertId(), 
                'name' => $name, 
                'color' => $color,
                'abrev' => $abrev,
                'professor' => $professor,
                'credits' => $credits
                ], 201);
            break;

        case 'PUT':
            if ($id === null) {
                response(['error' => 'Ingrese un id'], 400);
            }

            [$name, $color, $abrev, $professor, $credits] = validateSubject(readJson());

            // rowCount() is also 0 when no value changes, so check first that it exists
            $exists = $pdo->prepare('SELECT id FROM subjects WHERE id = :id');
            $exists->execute(['id' => $id]);

            if (!$exists->fetch()) {
                response(['error' => 'No se encontró la materia'], 404);
            }

            $stmt = $pdo->prepare('UPDATE subjects SET name = :name, color = :color, abrev = :abrev, professor = :professor, credits = :credits WHERE id = :id');
            $stmt->execute([
                'name' => $name,
                'color' => $color,
                'abrev' => $abrev,
                'professor' => $professor,
                'credits' => $credits,
                'id' => $id
            ]);

            response([
                'id' => $id,
                'name' => $name,
                'color' => $color,
                'abrev' => $abrev,
                'professor' => $professor,
                'credits' => $credits
            ]);
            break;

        case 'DELETE':
            if ($id === null) {
                response(['error' => 'Ingrese un id'], 400);
            }

            try {
                $stmt = $pdo->prepare('DELETE FROM subjects WHERE id = :id');
                $stmt->execute(['id' => $id]);
            } catch (PDOException $e) {
                if ($e->getCode() === '23000') { // foreign key: some tasks still use this subject
                    response(['error' => 'La materia tiene tareas y no se puede eliminar'], 409);
                }
                throw $e;
            }

            if ($stmt->rowCount() === 0) {
                response(['error' => 'No se encontró la materia'], 404);
            }

            http_response_code(204);
            exit;

        default:
            response(['error' => 'Método no permitido'], 405);
    }
} catch (PDOException $e) {
    response(['error' => 'Ocurrió un error'], 500);
}
