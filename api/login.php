<?php
require __DIR__ . '/auth.php';
require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    response(['error' => 'Método no permitido'], 405);
}

$d        = readJson();
$email    = trim($d['email'] ?? '');
$password = $d['password'] ?? '';

try {
    $stmt = connect()->prepare(
        'SELECT id, name, last_name, email, password, group_id FROM users WHERE email = :email'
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