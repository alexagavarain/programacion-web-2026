<?php
require __DIR__ . '/auth.php';
require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    response(['error' => 'Método no permitido'], 405);
}

$d        = readJson();
$name   = trim($d['name'] ?? '');
$email    = trim($d['email'] ?? '');
$lastName = trim($d['last-name'] ?? $d['last_name'] ?? '');
$password = $d['password'] ?? '';
$groupId = 1;

if (
    mb_strlen($name) < 3 ||
    mb_strlen($lastName) < 3 ||
    !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    strlen($password) < 8
) {
    response(['error' => 'Datos inválidos'], 422);
}

try {
    $pdo  = connect();
    $stmt = $pdo->prepare(
        'INSERT INTO users (name, last_name, email, password, group_id) VALUES (:name, :last_name, :email, :hash, :group_id)'
    );
    $stmt->execute([
        'name' => $name,
        'last_name' => $lastName,
        'email' => $email,
        'hash'   => password_hash($password, PASSWORD_DEFAULT),
        'group_id' => $groupId //CAMBIARRRRRRRRRRRRRRRRRRRRRRRRRR
    ]);
    $id = (int) $pdo->lastInsertId();

    response(openSession(['id' => $id, 'name' => $name, 'last_name' => $lastName, 'email' => $email, 'group_id' => $groupId]), 201);
} catch (PDOException $e) {
    if ($e->getCode() === '23000') {   // correo repetido (UNIQUE)
        response(['error' => 'Ese correo ya está registrado'], 409);
    }
    error_log($e->getMessage());
    response(['error' => 'No se pudo registrar'], 500);
}