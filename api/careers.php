<?php
require_once __DIR__ . '/helpers.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/auth.php';

function validateCareer(array $input): array
{
    $name = trim($input['name'] ?? '');
    $abrev = trim($input['abrev'] ?? '');

    if ($name === '') {
        response(['error' => 'El nombre de la carrera es obligatorio'], 422);
    }

    if (strlen($name) > 100) {
        response(['error' => 'El nombre de la carrera no puede tener más de 100 caracteres'], 422);
    }

    if (strlen($abrev) > 10) {
        response(['error' => 'La abreviatura no puede tener más de 10 caracteres'], 422);
    }

    return [$name, $abrev !== '' ? $abrev : null]; 
}


try {
  $pdo = connect();
  $method = $_SERVER['REQUEST_METHOD'];
  $id = isset($_GET['id']) ? (int) $_GET['id'] : null;

  if ($method === 'POST' || $method === 'PUT' || $method === 'DELETE') {
        requireAdmin();
    }

  switch($method){
    case 'GET':
      if (isset($_GET['id'])) {
        $stmt = $pdo->prepare(
            'SELECT id, name, abrev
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
              'SELECT id, name, abrev
              FROM careers
              WHERE name LIKE :search
              ORDER BY id ASC'
          );
          $stmt->execute(['search' => "%$search%"]);
      } else {
          $stmt = $pdo->query(
              'SELECT id, name, abrev
              FROM careers
              ORDER BY id ASC'
          );
      }

      response($stmt->fetchAll());
      break;

    case 'POST': 
      [$name, $abrev] = validateCareer(readJson());
      $stmt = $pdo->prepare(
          'INSERT INTO careers (name, abrev)
          VALUES (:name, :abrev)'
      );
      $stmt->execute([
          'name' => $name,
          'abrev' => $abrev
      ]);

      response(['id' => $pdo->lastInsertId(), 'name' => $name, 'abrev' => $abrev], 201);
      break;
    case 'PUT':
      if ($id === null) {
          response(['error' => 'Ingrese un id'], 400);
      }

      [$name, $abrev] = validateCareer(readJson());

      $stmt = $pdo->prepare(
          'UPDATE careers
          SET name = :name, abrev = :abrev
          WHERE id = :id'
      );
      $stmt->execute([
          'id' => $id,
          'name' => $name,
          'abrev' => $abrev
      ]);

      if ($stmt->rowCount() === 0) {
          response(['error' => 'Carrera no encontrada'], 404);
      }

      response(['id' => $id, 'name' => $name, 'abrev' => $abrev]);
      break;
    case 'DELETE':
      if ($id === null) {
          response(['error' => 'Ingrese un id'], 400);
      }
      $stmt = $pdo->prepare(
          'DELETE FROM careers
          WHERE id = :id'
      );
      $stmt->execute(['id' => $id]);
      
      if ($stmt->rowCount() === 0) {
          response(['error' => 'Carrera no encontrada'], 404);
      }

      http_response_code(204);
      exit;      
    default:
      response(['error' => 'Método no permitido'], 405);
  }
} catch (PDOException $e) {
  response(['error' => 'Ocurrió un error'], 500);
}