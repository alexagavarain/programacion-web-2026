<?php
require __DIR__ . '/helpers.php';
require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
}

try {
  $pdo = connect();
  $method = $_SERVER['REQUEST_METHOD'];
  $id = isset($_GET['id']) ? (int) $_GET['id'] : null;

  if ($method === 'GET'){
    if (isset($_GET['id'])) {
      $stmt = $pdo->prepare(
          'SELECT id, name
            FROM careers
            WHERE id = :id'
      );

      $stmt->execute([
          'id'     => $id,
      ]);
      $career = $stmt->fetch();

      if (!$career) {
          response(['error' => 'Carrera no encontrada'], 404);
      }
      response($career);
    }

    $search = trim($_GET['search'] ?? '');

    if ($search !== '') {
        $stmt = $pdo->prepare(
            'SELECT id, name
             FROM careers
             WHERE name LIKE :search
             ORDER BY id ASC'
        );
        $stmt->execute(['search' => "%$search%"]);
    } else {
        $stmt = $pdo->query(
            'SELECT id, name
             FROM careers
             ORDER BY id ASC'
        );
    }

    response($stmt->fetchAll());
  } else {
    response(['error' => 'Método no permitido'], 405);
  }
} catch (PDOException $e) {
  response(['error' => 'Ocurrió un error'], 500);
}