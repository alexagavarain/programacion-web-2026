<?php
require_once __DIR__ . '/helpers.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/auth.php';

function validateGroup(array $input): array
{
    $careerId = $input['career_id'] ?? '';
    $semester = $input['semester'] ?? '';

    if (!is_numeric($careerId) || (int) $careerId <= 0) {
        response(['error' => 'Elige una carrera'], 422);
    }

    if (!is_numeric($semester) || (int) $semester < 1 || (int) $semester > 9) {
        response(['error' => 'El semestre debe ser un número del 1 al 9'], 422);
    }

    return [(int) $careerId, (int) $semester];
}

// A group with the name and abbreviation of its career, as the cards show it
function findGroup(PDO $pdo, int $id)
{
    $stmt = $pdo->prepare(
        'SELECT `groups`.id,
                `groups`.career_id,
                `groups`.semester,
                careers.name AS career,
                careers.abrev AS career_abrev
         FROM `groups`
         JOIN careers ON careers.id = `groups`.career_id
         WHERE `groups`.id = :id'
    );
    $stmt->execute(['id' => $id]);
    return $stmt->fetch();
}

// Register and profile find the group by career and semester, so there can only be one
function checkDuplicateGroup(PDO $pdo, int $careerId, int $semester, ?int $id = null): void
{
    $stmt = $pdo->prepare(
        'SELECT id FROM `groups`
         WHERE career_id = :career_id AND semester = :semester'
    );
    $stmt->execute(['career_id' => $careerId, 'semester' => $semester]);
    $found = $stmt->fetch();

    if ($found && (int) $found['id'] !== $id) {
        response(['error' => 'Ya existe un grupo de esa carrera y semestre'], 409);
    }
}

try {
    $pdo = connect();
    $method = $_SERVER['REQUEST_METHOD'];
    $id = isset($_GET['id']) ? (int) $_GET['id'] : null;

    if ($method === 'POST' || $method === 'PUT' || $method === 'DELETE') {
        requireAdmin();
    }

    switch ($method) {
        case 'GET':
            if (isset($_GET['id'])) {
                $group = findGroup($pdo, $id);

                if (!$group) {
                    response(['error' => 'Grupo no encontrado'], 404);
                }
                response($group);
            }

            $search = trim($_GET['search'] ?? '');

            if ($search !== '') {
                $stmt = $pdo->prepare(
                    'SELECT `groups`.id,
                            `groups`.career_id,
                            `groups`.semester,
                            careers.name AS career,
                            careers.abrev AS career_abrev
                     FROM `groups`
                     JOIN careers ON careers.id = `groups`.career_id
                     WHERE careers.name LIKE :name OR careers.abrev LIKE :abrev
                     ORDER BY careers.name ASC, `groups`.semester ASC'
                );
                // Without emulated prepares a placeholder can't be used twice, so there are two
                $stmt->execute([
                    'name'  => "%$search%",
                    'abrev' => "%$search%"
                ]);
            } else {
                $stmt = $pdo->query(
                    'SELECT `groups`.id,
                            `groups`.career_id,
                            `groups`.semester,
                            careers.name AS career,
                            careers.abrev AS career_abrev
                     FROM `groups`
                     JOIN careers ON careers.id = `groups`.career_id
                     ORDER BY careers.name ASC, `groups`.semester ASC'
                );
            }

            response($stmt->fetchAll());
            break;

        case 'POST':
            [$careerId, $semester] = validateGroup(readJson());
            checkDuplicateGroup($pdo, $careerId, $semester);

            $stmt = $pdo->prepare(
                'INSERT INTO `groups` (career_id, semester)
                 VALUES (:career_id, :semester)'
            );
            $stmt->execute([
                'career_id' => $careerId,
                'semester'  => $semester
            ]);

            response(findGroup($pdo, (int) $pdo->lastInsertId()), 201);
            break;

        case 'PUT':
            if ($id === null) {
                response(['error' => 'Ingrese un id'], 400);
            }

            [$careerId, $semester] = validateGroup(readJson());

            // rowCount() is 0 when the same values are saved, so check first that it exists
            if (!findGroup($pdo, $id)) {
                response(['error' => 'Grupo no encontrado'], 404);
            }

            checkDuplicateGroup($pdo, $careerId, $semester, $id);

            $stmt = $pdo->prepare(
                'UPDATE `groups`
                 SET career_id = :career_id, semester = :semester
                 WHERE id = :id'
            );
            $stmt->execute([
                'id'        => $id,
                'career_id' => $careerId,
                'semester'  => $semester
            ]);

            response(findGroup($pdo, $id));
            break;

        case 'DELETE':
            if ($id === null) {
                response(['error' => 'Ingrese un id'], 400);
            }

            // Its students keep their account without a group (SET NULL) and its subject links are removed (CASCADE)
            $stmt = $pdo->prepare(
                'DELETE FROM `groups`
                 WHERE id = :id'
            );
            $stmt->execute(['id' => $id]);

            if ($stmt->rowCount() === 0) {
                response(['error' => 'Grupo no encontrado'], 404);
            }

            http_response_code(204);
            exit;

        default:
            response(['error' => 'Método no permitido'], 405);
    }
} catch (PDOException $e) {
    if ($e->getCode() === '23000') { // foreign key: the career does not exist
        response(['error' => 'La carrera elegida no existe'], 422);
    }
    response(['error' => 'Ocurrió un error'], 500);
}
