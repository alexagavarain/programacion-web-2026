<?php
require_once __DIR__ . '/helpers.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/auth.php';

function validateCareer(array $input): array
{
    $name = trim($input['name'] ?? '');
    $abrev = trim($input['abrev'] ?? '');

    if ($name === '') {
        response(['error' => 'El nombre de la carrera es obligatorio'], 422);
    }

    if (mb_strlen($name) > 100) {
        response(['error' => 'El nombre de la carrera no puede tener más de 100 caracteres'], 422);
    }

    if (mb_strlen($abrev) > 10) {
        response(['error' => 'La abreviatura no puede tener más de 10 caracteres'], 422);
    }

    return [$name, $abrev !== '' ? $abrev : null];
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
                $stmt = $pdo->prepare(
                    'SELECT careers.id,
                            careers.name,
                            careers.abrev,
                            COUNT(`groups`.id) AS groups_count
                     FROM careers
                     LEFT JOIN `groups` ON `groups`.career_id = careers.id
                     WHERE careers.id = :id
                     GROUP BY careers.id, careers.name, careers.abrev'
                );

                $stmt->execute(['id' => $id]);
                $career = $stmt->fetch();

                if (!$career) {
                    response(['error' => 'Carrera no encontrada'], 404);
                }

                $career['id'] = (int) $career['id'];
                $career['groups_count'] = (int) $career['groups_count'];
                response($career);
            }

            $search = trim($_GET['search'] ?? '');

            if ($search !== '') {
                $stmt = $pdo->prepare(
                    'SELECT careers.id,
                            careers.name,
                            careers.abrev,
                            COUNT(`groups`.id) AS groups_count
                     FROM careers
                     LEFT JOIN `groups` ON `groups`.career_id = careers.id
                     WHERE careers.name LIKE :name OR careers.abrev LIKE :abrev
                     GROUP BY careers.id, careers.name, careers.abrev
                     ORDER BY careers.id ASC'
                );
                // Without emulated prepares a placeholder can't be used twice, so there are two
                $stmt->execute([
                    'name'  => "%$search%",
                    'abrev' => "%$search%"
                ]);
            } else {
                $stmt = $pdo->query(
                    'SELECT careers.id,
                            careers.name,
                            careers.abrev,
                            COUNT(`groups`.id) AS groups_count
                     FROM careers
                     LEFT JOIN `groups` ON `groups`.career_id = careers.id
                     GROUP BY careers.id, careers.name, careers.abrev
                     ORDER BY careers.id ASC'
                );
            }

            $careers = array_map(function ($row) {
                $row['id'] = (int) $row['id'];
                $row['groups_count'] = (int) $row['groups_count'];
                return $row;
            }, $stmt->fetchAll());

            response($careers);
            break;

        case 'POST':
            [$name, $abrev] = validateCareer(readJson());
            $stmt = $pdo->prepare(
                'INSERT INTO careers (name, abrev)
                 VALUES (:name, :abrev)'
            );
            $stmt->execute([
                'name'  => $name,
                'abrev' => $abrev
            ]);

            response([
                'id'           => (int) $pdo->lastInsertId(),
                'name'         => $name,
                'abrev'        => $abrev,
                'groups_count' => 0
            ], 201);
            break;

        case 'PUT':
            if ($id === null) {
                response(['error' => 'Ingrese un id'], 400);
            }

            [$name, $abrev] = validateCareer(readJson());

            $check = $pdo->prepare('SELECT id FROM careers WHERE id = :id');
            $check->execute(['id' => $id]);
            if (!$check->fetch()) {
                response(['error' => 'Carrera no encontrada'], 404);
            }

            $stmt = $pdo->prepare(
                'UPDATE careers
                 SET name = :name, abrev = :abrev
                 WHERE id = :id'
            );
            $stmt->execute([
                'id'    => $id,
                'name'  => $name,
                'abrev' => $abrev
            ]);

            $countStmt = $pdo->prepare('SELECT COUNT(*) FROM `groups` WHERE career_id = :id');
            $countStmt->execute(['id' => $id]);
            $groupsCount = (int) $countStmt->fetchColumn();

            response([
                'id'           => $id,
                'name'         => $name,
                'abrev'        => $abrev,
                'groups_count' => $groupsCount
            ]);
            break;

        case 'DELETE':
            if ($id === null) {
                response(['error' => 'Ingrese un id'], 400);
            }

            $stmt = $pdo->prepare(
                'DELETE FROM careers
                 WHERE id = :id'
            );
            $stmt->execute(['id' => $id]);

            if ($stmt->rowCount() === 0) {
                response(['error' => 'Carrera no encontrada'], 404);
            }

            http_response_code(204);
            exit;

        default:
            response(['error' => 'Método no permitido'], 405);
    }
} catch (PDOException $e) {
    if ($e->getCode() === '23000') {
        response(['error' => 'La carrera ya existe o tiene grupos asociados'], 409);
    }
    response(['error' => 'Ocurrió un error'], 500);
}