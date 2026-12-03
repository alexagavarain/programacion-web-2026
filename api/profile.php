<?php
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    response(['error' => 'Método no permitido'], 405);
}

$user = loginAccess();

$d        = readJson();
$name     = trim($d['name'] ?? '');
$lastName = trim($d['last_name'] ?? '');
$email    = trim($d['email'] ?? '');
$career   = (int) ($d['career'] ?? 0);
$semester = (int) ($d['semester'] ?? 0);

if (mb_strlen($name) < 3) {
    response(['error' => 'El nombre debe contener mínimo 3 letras'], 422);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    response(['error' => 'El correo institucional no es válido'], 422);
}

// The admin has no group, so only a student chooses career and semester
$isAdmin = $user['role'] === 'ADMIN';

if (!$isAdmin && ($career <= 0 || $semester <= 0)) {
    response(['error' => 'Elige tu carrera y tu semestre'], 422);
}

try {
    $pdo = connect();
    $groupId = null;

    // The group comes from the career and semester, like in the register
    if (!$isAdmin) {
        $stmtGroup = $pdo->prepare(
            'SELECT id FROM groups
             WHERE career_id = :career_id
               AND semester = :semester'
        );
        $stmtGroup->execute([
            'career_id' => $career,
            'semester'  => $semester
        ]);
        $foundGroup = $stmtGroup->fetch();

        if (!$foundGroup) {
            response(['error' => 'Todavía no hay un grupo para esa carrera y semestre. Elige otra combinación.'], 404);
        }

        $groupId = (int) $foundGroup['id'];
    }

    $stmtUser = $pdo->prepare(
        'UPDATE users
         SET name = :name, last_name = :last_name, email = :email, group_id = :group_id
         WHERE id = :id'
    );
    $stmtUser->execute([
        'name'     => $name,
        'last_name' => $lastName,
        'email'    => $email,
        'group_id' => $groupId,
        'id'       => (int) $user['id']
    ]);

    // Same data the login puts in the session, so the session stays up to date
    $stmt = $pdo->prepare(
        'SELECT users.id AS id,
                users.name AS name,
                users.last_name AS last_name,
                users.email AS email,
                users.group_id AS group_id,
                users.role AS role,
                groups.career_id AS career_id,
                careers.name AS career,
                groups.semester AS semester
         FROM users
         LEFT JOIN groups ON groups.id = users.group_id
         LEFT JOIN careers ON groups.career_id = careers.id
         WHERE users.id = :id'
    );
    $stmt->execute(['id' => (int) $user['id']]);

    response(openSession($stmt->fetch()));
} catch (PDOException $e) {
    if ($e->getCode() === '23000') {
        response(['error' => 'Ese correo ya está registrado en otra cuenta'], 409);
    }
    error_log($e->getMessage());
    response(['error' => 'No pudimos guardar tu perfil. Intenta de nuevo en unos minutos.'], 500);
}
