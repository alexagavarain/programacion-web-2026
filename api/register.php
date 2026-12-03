<?php
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    response(['error' => 'Método no permitido'], 405);
}

// LOAD REGISTER DATA
$d        = readJson();
$name     = trim($d['name'] ?? '');
$lastName = trim($d['last-name'] ?? $d['last_name'] ?? '');
$email    = trim($d['email'] ?? '');
$password = $d['password'] ?? '';
$role     = trim($d['role'] ?? 'USER');
$career   = trim($d['career'] ?? '');
$semester = (int) ($d['semester'] ?? 0);

// REQUIRE ADMIN EN CREAR ADMIN
if (!in_array($role, ['USER', 'ADMIN'], true)) { // exact match, so "admin" in lowercase is rejected
    response(['error' => 'Rol inválido'], 422);
}
if ($role === 'ADMIN') {
    requireAdmin();
}

// VALIDACIONES
if (
    mb_strlen($name) < 3 ||
    mb_strlen($lastName) < 3 ||
    !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    strlen($password) < 8 ||
    $career === '' || $semester <= 0
) {
    response(['error' => 'Datos inválidos'], 422);
}

$pdo = null;

try {
    $pdo = connect();
    $pdo->beginTransaction();

    // OBTENER ID DE GRUPO
    $stmtGroup = $pdo->prepare(
        'SELECT groups.id, careers.name AS career
         FROM groups
         JOIN careers ON groups.career_id = careers.id
         WHERE groups.career_id = :career_id
           AND groups.semester = :semester
         LIMIT 1'
    );
    $stmtGroup->execute([
        'career_id' => $career,
        'semester'  => $semester
    ]);
    $foundGroup = $stmtGroup->fetch();

    if (!$foundGroup) {
        $pdo->rollBack();
        response(['error' => 'El grupo seleccionado no existe'], 404);
    }

    $groupId    = (int) $foundGroup['id'];
    $careerName = $foundGroup['career'];

    // INSERTAR USUARIO
    $stmtUser = $pdo->prepare(
        'INSERT INTO users (name, last_name, email, password, role, group_id) 
         VALUES (:name, :last_name, :email, :hash, :role, :group_id)'
    );
    $stmtUser->execute([
        'name'      => $name,
        'last_name' => $lastName,
        'email'     => $email,
        'hash'      => password_hash($password, PASSWORD_DEFAULT),
        'role'      => $role,
        'group_id'  => $groupId
    ]);

    $userId = (int) $pdo->lastInsertId();

    // PREPARAR SESIÓN
    $sessionData = openSession([
        'id'        => $userId,
        'name'      => $name,
        'last_name' => $lastName,
        'email'     => $email,
        'role'      => $role,
        'group_id'  => $groupId,
        'career_id' => (int) $career,
        'career'    => $careerName,
        'semester'  => $semester
    ]);

    // CONFIRMAR TRANSACCIÓN
    $pdo->commit();

    response($sessionData, 201);

} catch (PDOException $e) {
    if ($pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    if ($e->getCode() === '23000') {
        response(['error' => 'Ese correo ya está registrado'], 409);
    }
    response(['error' => 'No pudimos crear tu cuenta. Intenta de nuevo en unos minutos.'], 500);

} catch (Throwable $e) {
    if ($pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    response(['error' => 'Error interno al procesar el registro.'], 500);
}