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
    $pdo = connect();

    // Only the id and the hash are needed to check the password
    $stmt = $pdo->prepare('SELECT id, password FROM users WHERE email = :email');
    $stmt->execute(['email' => $email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password'])) {
        response(['error' => 'Correo o contraseña incorrectos'], 401);
    }

    // The session data comes from the view, without the password
    $stmt = $pdo->prepare('SELECT * FROM v_user_profile WHERE id = :id');
    $stmt->execute(['id' => $user['id']]);

    response(openSession($stmt->fetch()));
} catch (PDOException $e) {
    error_log($e->getMessage());
    response(['error' => 'No se pudo iniciar sesión'], 500);
}