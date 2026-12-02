<?php
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    response(['error' => 'Método no permitido'], 405);
}

$d        = readJson();
$name     = trim($d['name'] ?? '');
$lastName = trim($d['last-name'] ?? $d['last_name'] ?? '');
$email    = trim($d['email'] ?? '');
$password = $d['password'] ?? '';
$career   = trim($d['career'] ?? '');
$semester = (int) ($d['semester'] ?? 0);

if (
    mb_strlen($name) < 3 ||
    mb_strlen($lastName) < 3 ||
    !filter_var($email, FILTER_VALIDATE_EMAIL) ||
    strlen($password) < 8 ||
    $career === '' || $semester <= 0 
) {
    response(['error' => 'Datos inválidos'], 422);
}

try {
    $pdo = connect();
    $pdo->beginTransaction();

    $stmtGroup = $pdo->prepare(
        'SELECT id FROM groups 
         WHERE career_id = :career_id
           AND semester = :semester 
         LIMIT 1'
    );
    $stmtGroup->execute([
        'career_id'       => $career,
        'semester'     => $semester
    ]);
    $foundGroup = $stmtGroup->fetch();

    if ($foundGroup) {
        $groupId = (int) $foundGroup['id'];
    } else {
        $pdo->rollBack(); response(['error' => 'El grupo seleccionado no existe'], 404);
    }

    $stmtUser = $pdo->prepare(
        'INSERT INTO users (name, last_name, email, password, group_id) 
         VALUES (:name, :last_name, :email, :hash, :group_id)'
    );
    $stmtUser->execute([
        'name'      => $name,
        'last_name' => $lastName,
        'email'     => $email,
        'hash'      => password_hash($password, PASSWORD_DEFAULT),
        'group_id'  => $groupId
    ]);

    $userId = (int) $pdo->lastInsertId();
    $pdo->commit();

    response(
        openSession([
            'id'        => $userId,
            'name'      => $name,
            'last_name' => $lastName,
            'email'     => $email,
            'group_id'  => $groupId
        ]),
        201
    );
}  catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    if ($e->getCode() === '23000') {
        response(['error' => 'Ese correo ya está registrado'], 409);
    }
    response(['error' => 'SQL Error: ' . $e->getMessage()], 500);
}