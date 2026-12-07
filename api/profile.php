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

if (mb_strlen($name) > 50) {
    response(['error' => 'El nombre no puede tener más de 50 caracteres'], 422);
}

if (mb_strlen($lastName) < 3) {
    response(['error' => 'Tu apellido debe contener mínimo 3 letras'], 422);
}

if (mb_strlen($lastName) > 100) {
    response(['error' => 'Tu apellido no puede tener más de 100 caracteres'], 422);
}

// Same rule as the CHECK chk_email_uabcs of the users table
if (strlen($email) > 50 || !preg_match('/^[a-zA-Z0-9._%+-]+@(alu\.)?uabcs\.mx$/', $email)) {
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
            'SELECT id FROM `groups`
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
    $stmt = $pdo->prepare('SELECT * FROM v_user_profile WHERE id = :id');
    $stmt->execute(['id' => (int) $user['id']]);

    response(openSession($stmt->fetch()));
} catch (PDOException $e) {
    $code = $e->errorInfo[1] ?? null;

    if ($code === 1062) { // duplicate key: another account has this email
        response(['error' => 'Ese correo ya está registrado en otra cuenta'], 409);
    }
    if ($code === 4025 || $code === 3819 || $code === 1406) { // CHECK failed (MariaDB 4025, MySQL 3819) or data too long
        response(['error' => 'Datos inválidos'], 422);
    }
    error_log($e->getMessage());
    response(['error' => 'No pudimos guardar tu perfil. Intenta de nuevo en unos minutos.'], 500);
}
