<?php
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    response(['error' => 'Método no permitido'], 405);
}

$d        = readJson();
$email    = trim($d['email'] ?? '');
$password = $d['password'] ?? '';

try {
    $stmt = connect()->prepare(
    'SELECT users.id AS id,
            users.name AS name,
            users.last_name AS last_name,
            users.email AS email,
            users.password AS password,
            users.group_id AS group_id,
            users.role as role,
            groups.career_id AS career_id,
            careers.name AS career,
            groups.semester AS semester
     FROM users
     LEFT JOIN groups ON groups.id = users.group_id
     LEFT JOIN careers ON groups.career_id = careers.id
     WHERE users.email = :email'
    );
    $stmt->execute(['email' => $email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password'])) {
        response(['error' => 'Correo o contraseña incorrectos'], 401);
    }

    response(openSession($user));
} catch (PDOException $e) {
    error_log($e->getMessage());
    response(['error' => 'No se pudo iniciar sesión'], 500);
}