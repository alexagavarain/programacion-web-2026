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
    mb_strlen($name) < 3 || mb_strlen($name) > 50 ||
    mb_strlen($lastName) < 3 || mb_strlen($lastName) > 100 ||
    $career === '' || $semester <= 0
) {
    response(['error' => 'Datos inválidos'], 422);
}

// Same rule as the CHECK chk_email_uabcs of the users table
if (strlen($email) > 50 || !preg_match('/^[a-zA-Z0-9._%+-]+@(alu\.)?uabcs\.mx$/', $email)) {
    response(['error' => 'Usa tu correo institucional @alu.uabcs.mx'], 422);
}

// bcrypt only uses the first 72 bytes of the password
if (strlen($password) < 8 || strlen($password) > 72) {
    response(['error' => 'La contraseña debe tener entre 8 y 72 caracteres'], 422);
}

try {
    $pdo = connect();

    // CREATE USER: sp_register finds the group and saves the user in one transaction
    $stmt = $pdo->prepare(
        'CALL sp_register(:name, :last_name, :email, :hash, :career, :semester, :role, @id)'
    );
    $stmt->execute([
        'name'      => $name,
        'last_name' => $lastName,
        'email'     => $email,
        'hash'      => password_hash($password, PASSWORD_DEFAULT),
        'career'    => (int) $career,
        'semester'  => $semester,
        'role'      => $role
    ]);
    $stmt->closeCursor(); // frees the connection before the next query

    // The OUT parameter @id has the id of the new user
    $userId = (int) $pdo->query('SELECT @id AS id')->fetch()['id'];

    // PREPARE SESSION
    $stmt = $pdo->prepare('SELECT * FROM v_user_profile WHERE id = :id');
    $stmt->execute(['id' => $userId]);

    response(openSession($stmt->fetch()), 201);

} catch (PDOException $e) {
    $code = $e->errorInfo[1] ?? null;

    if ($code === 1062) { // duplicate key: the email already exists
        response(['error' => 'Ese correo ya está registrado'], 409);
    }
    if ($code === 4025 || $code === 3819 || $code === 1406) { // CHECK failed (MariaDB 4025, MySQL 3819) or data too long
        response(['error' => 'Datos inválidos'], 422);
    }
    if ($e->getCode() === '45000') { // SIGNAL of sp_register
        response(['error' => 'El grupo seleccionado no existe'], 404);
    }
    error_log($e->getMessage());
    response(['error' => 'No pudimos crear tu cuenta. Intenta de nuevo en unos minutos.'], 500);

} catch (Throwable $e) {
    error_log($e->getMessage());
    response(['error' => 'Error interno al procesar el registro.'], 500);
}