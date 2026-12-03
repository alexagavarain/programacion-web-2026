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

    if (mb_strlen($name) > 50) {
        response(['error' => 'El nombre de la materia no puede tener más de 50 caracteres'], 422);
    }

    if (mb_strlen($color) > 10) {
        response(['error' => 'El color no puede tener más de 10 caracteres'], 422);
    }

    // Same colors as the select of the subject dialog
    if ($color !== '' && !in_array($color, ['#2563EB', '#0A92B3', '#40A471', '#B95E1A', '#BE185D', '#7C3AED'], true)) {
        response(['error' => 'Elige uno de los colores de la lista'], 422);
    }

    if (mb_strlen($abrev) > 10) {
        response(['error' => 'La abreviatura no puede tener más de 10 caracteres'], 422);
    }

    if (mb_strlen($professor) > 50) {
        response(['error' => 'El nombre del profesor no puede tener más de 50 caracteres'], 422);
    }

    if ($credits !== '' && (!is_numeric($credits) || (int) $credits < 0)) {
        response(['error' => 'Los créditos deben ser un número entero no negativo'], 422);
    }

    return [$name, $color !== '' ? $color : null, $abrev !== '' ? $abrev : null, $professor !== '' ? $professor : null, $credits !== '' ? (int) $credits : null]; // an empty color is saved as NULL
}

// Group ids that the admin sends; each one must be a positive integer
function readGroupIds(array $input): array
{
    $groupIds = $input['groupIds'] ?? [];

    if (!is_array($groupIds)) {
        response(['error' => 'Los grupos deben enviarse como una lista'], 422);
    }

    $cleanIds = [];
    foreach ($groupIds as $groupId) {
        if (!is_numeric($groupId) || (int) $groupId <= 0) {
            response(['error' => 'Uno de los grupos no es válido'], 422);
        }
        // A repeated group is only saved once
        if (!in_array((int) $groupId, $cleanIds, true)) {
            $cleanIds[] = (int) $groupId;
        }
    }

    return $cleanIds;
}

// Replaces the groups of a subject: removes the old links and adds the new ones
function saveSubjectGroups(PDO $pdo, int $subjectId, array $groupIds): void
{
    $delete = $pdo->prepare('DELETE FROM group_subjects WHERE subject_id = :subject_id');
    $delete->execute(['subject_id' => $subjectId]);

    $insert = $pdo->prepare('INSERT INTO group_subjects (group_id, subject_id) VALUES (:group_id, :subject_id)');
    foreach ($groupIds as $groupId) {
        try {
            $insert->execute(['group_id' => $groupId, 'subject_id' => $subjectId]);
        } catch (PDOException $e) {
            if ($e->getCode() === '23000') { // foreign key: the group does not exist
                $pdo->rollBack();
                response(['error' => 'Uno de los grupos seleccionados ya no existe. Recarga la página y vuelve a elegirlos.'], 422);
            }
            throw $e;
        }
    }
}

// Groups of every subject with a readable label, for the admin view
function subjectGroups(PDO $pdo): array
{
    $stmt = $pdo->query(
        'SELECT group_subjects.subject_id, groups.id, groups.semester, careers.abrev
         FROM group_subjects
         JOIN groups ON groups.id = group_subjects.group_id
         JOIN careers ON careers.id = groups.career_id
         ORDER BY careers.abrev, groups.semester'
    );

    $bySubject = [];
    foreach ($stmt->fetchAll() as $row) {
        $bySubject[$row['subject_id']][] = [
            'id'    => (int) $row['id'],
            'label' => $row['abrev'] . ' · ' . $row['semester'] . '.º semestre'
        ];
    }
    return $bySubject;
}

// A student can only change the subjects linked to their own account
function isPersonalSubject(PDO $pdo, int $subjectId, int $userId): bool
{
    $stmt = $pdo->prepare('SELECT id FROM user_subjects WHERE subject_id = :subject_id AND user_id = :user_id');
    $stmt->execute(['subject_id' => $subjectId, 'user_id' => $userId]);
    return (bool) $stmt->fetch();
}

// A student can see the subjects linked to their group
function isGroupSubject(PDO $pdo, int $subjectId, int $groupId): bool
{
    $stmt = $pdo->prepare('SELECT id FROM group_subjects WHERE subject_id = :subject_id AND group_id = :group_id');
    $stmt->execute(['subject_id' => $subjectId, 'group_id' => $groupId]);
    return (bool) $stmt->fetch();
}


try {
    $pdo = connect();
    $method = $_SERVER['REQUEST_METHOD'];
    $id = isset($_GET['id']) ? (int) $_GET['id'] : null;
    $user = loginAccess();
    $userId = (int) $user['id'];
    $isAdmin = ($user['role'] ?? 'USER') === 'ADMIN';
    $groupId = isset($user['group_id']) ? (int) $user['group_id'] : -1;

    switch ($method) {
        case 'GET':
            if ($id !== null) {
                $stmt = $pdo->prepare('SELECT id, name, color, professor, credits, abrev FROM subjects WHERE id = :id');
                $stmt->execute(['id' => $id]);
                $subject = $stmt->fetch();

                if (!$subject) {
                    response(['error' => 'Materia no encontrada'], 404);
                }

                // Another student's subject answers 404, so its data does not leak
                if (!$isAdmin && !isGroupSubject($pdo, $id, $groupId) && !isPersonalSubject($pdo, $id, $userId)) {
                    response(['error' => 'Materia no encontrada'], 404);
                }
                response($subject);
            }

            $search = trim($_GET['search'] ?? '');
            $escapedSearch = addcslashes($search, '%_\\');
            $searchPattern = "%$escapedSearch%";

            // ADMIN: every subject of the plan (not the personal ones) with its groups
            if ($isAdmin) {
                // A subject without a row in user_subjects is not personal
                $stmt = $pdo->prepare(
                    'SELECT subjects.id, subjects.name, subjects.color, subjects.professor, subjects.credits, subjects.abrev
                     FROM subjects
                     LEFT JOIN user_subjects ON user_subjects.subject_id = subjects.id
                     WHERE subjects.name LIKE :search AND user_subjects.id IS NULL
                     ORDER BY subjects.id'
                );
                $stmt->execute(['search' => $searchPattern]);
                $groups = subjectGroups($pdo);
                $subjects = [];
                foreach ($stmt->fetchAll() as $subject) {
                    $subject['personal'] = false;
                    $subject['groups'] = $groups[$subject['id']] ?? [];
                    $subjects[] = $subject;
                }

                response($subjects);
            }

            // STUDENT: first the subjects of their group, then their personal subjects
            $stmt = $pdo->prepare(
                'SELECT subjects.id, subjects.name, subjects.color, subjects.professor, subjects.credits, subjects.abrev
                 FROM subjects
                 JOIN group_subjects ON group_subjects.subject_id = subjects.id
                 WHERE subjects.name LIKE :search AND group_subjects.group_id = :group_id
                 ORDER BY subjects.id'
            );
            $stmt->execute([
                'search'   => $searchPattern,
                'group_id' => $groupId
            ]);
            $subjects = [];
            foreach ($stmt->fetchAll() as $subject) {
                $subject['personal'] = false;
                $subjects[] = $subject;
            }

            $stmt = $pdo->prepare(
                'SELECT subjects.id, subjects.name, subjects.color, subjects.professor, subjects.credits, subjects.abrev
                 FROM subjects
                 JOIN user_subjects ON user_subjects.subject_id = subjects.id
                 WHERE subjects.name LIKE :search AND user_subjects.user_id = :user_id
                 ORDER BY subjects.id'
            );
            $stmt->execute([
                'search'  => $searchPattern,
                'user_id' => $userId
            ]);
            foreach ($stmt->fetchAll() as $subject) {
                $subject['personal'] = true;
                $subjects[] = $subject;
            }

            response($subjects);
            break;

        case 'POST':
            $input = readJson();
            [$name, $color, $abrev, $professor, $credits] = validateSubject($input);
            $groupIds = $isAdmin ? readGroupIds($input) : [];

            // The subject and its links are saved together or not at all
            $pdo->beginTransaction();

            $stmt = $pdo->prepare('INSERT INTO subjects (name, color, abrev, professor, credits) VALUES (:name, :color, :abrev, :professor, :credits)');
            $stmt->execute([
                'name' => $name,
                'color' => $color,
                'abrev' => $abrev,
                'professor' => $professor,
                'credits' => $credits
            ]);
            $subjectId = (int) $pdo->lastInsertId();

            if ($isAdmin) {
                saveSubjectGroups($pdo, $subjectId, $groupIds);
            } else {
                $link = $pdo->prepare('INSERT INTO user_subjects (user_id, subject_id) VALUES (:user_id, :subject_id)');
                $link->execute(['user_id' => $userId, 'subject_id' => $subjectId]);
            }

            $pdo->commit();

            response([
                'id' => $subjectId,
                'name' => $name,
                'color' => $color,
                'abrev' => $abrev,
                'professor' => $professor,
                'credits' => $credits,
                'personal' => !$isAdmin,
                'groups' => $isAdmin ? (subjectGroups($pdo)[$subjectId] ?? []) : []
            ], 201);
            break;

        case 'PUT':
            if ($id === null) {
                response(['error' => 'Ingrese un id'], 400);
            }

            $input = readJson();
            [$name, $color, $abrev, $professor, $credits] = validateSubject($input);
            $groupIds = $isAdmin ? readGroupIds($input) : [];

            // rowCount() is also 0 when no value changes, so check first that it exists
            $exists = $pdo->prepare('SELECT id FROM subjects WHERE id = :id');
            $exists->execute(['id' => $id]);

            if (!$exists->fetch()) {
                response(['error' => 'No se encontró la materia'], 404);
            }

            if (!$isAdmin && !isPersonalSubject($pdo, $id, $userId)) {
                response(['error' => 'Solo puedes editar tus materias personales'], 403);
            }

            $pdo->beginTransaction();

            $stmt = $pdo->prepare('UPDATE subjects SET name = :name, color = :color, abrev = :abrev, professor = :professor, credits = :credits WHERE id = :id');
            $stmt->execute([
                'name' => $name,
                'color' => $color,
                'abrev' => $abrev,
                'professor' => $professor,
                'credits' => $credits,
                'id' => $id
            ]);

            if ($isAdmin) {
                saveSubjectGroups($pdo, $id, $groupIds);
            }

            $pdo->commit();

            response([
                'id' => $id,
                'name' => $name,
                'color' => $color,
                'abrev' => $abrev,
                'professor' => $professor,
                'credits' => $credits,
                'personal' => !$isAdmin,
                'groups' => $isAdmin ? (subjectGroups($pdo)[$id] ?? []) : []
            ]);
            break;

        case 'DELETE':
            if ($id === null) {
                response(['error' => 'Ingrese un id'], 400);
            }

            $exists = $pdo->prepare('SELECT id FROM subjects WHERE id = :id');
            $exists->execute(['id' => $id]);
            if (!$exists->fetch()) {
                response(['error' => 'No se encontró la materia'], 404);
            }

            if (!$isAdmin && !isPersonalSubject($pdo, $id, $userId)) {
                response(['error' => 'Solo puedes eliminar tus materias personales'], 403);
            }

            try {
                $stmt = $pdo->prepare('DELETE FROM subjects WHERE id = :id');
                $stmt->execute(['id' => $id]);
            } catch (PDOException $e) {
                if ($e->getCode() === '23000') { // foreign key: some tasks still use this subject
                    response(['error' => 'La materia tiene tareas y no se puede eliminar. Elimina o cambia de materia esas tareas primero.'], 409);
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
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    response(['error' => 'Ocurrió un error'], 500);
}
