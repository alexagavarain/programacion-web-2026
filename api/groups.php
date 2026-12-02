<?php
require_once __DIR__ . '/helpers.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/auth.php';

function validateGroup(array $input): array
{
    $idCareer = trim($input['id_career'] ?? '');
    $semester = trim($input['semester'] ?? '');

    if ($idCareer === '') {
        response(['error' => 'El ID de la carrera es obligatorio'], 422);
    }
    if ($semester === '') {
        response(['error' => 'El semestre es obligatorio'], 422);
    }
    if (!is_numeric($idCareer) || (int) $idCareer <= 0) {
        response(['error' => 'El ID de la carrera debe ser un número entero positivo'], 422);
    }
    if (!is_numeric($semester) || (int) $semester <= 0) {
        response(['error' => 'El semestre debe ser un número entero positivo'], 422);
    }

    return [(int) $idCareer, (int) $semester]; 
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
            'SELECT id, career_id, semester
              FROM groups
              WHERE id = :id'
        );

        $stmt->execute([
            'id'     => $id,
        ]);
        $group = $stmt->fetch();

        if (!$group) {
            response(['error' => 'Grupo no encontrado'], 404);
        }
        response($group);
      }

      $search = trim($_GET['search'] ?? '');

      if ($search !== '') {
          $stmt = $pdo->prepare(
              'SELECT id, career_id, semester
              FROM groups
              WHERE career_id LIKE :search
              ORDER BY id ASC'
          );
          $stmt->execute(['search' => "%$search%"]);
      } else {
          $stmt = $pdo->query(
              'SELECT id, career_id, semester
              FROM groups
              ORDER BY id ASC'
          );
      }

      response($stmt->fetchAll());
      break;

    case 'POST': 
      [$idCareer, $semester] = validateGroup(readJson());
      $stmt = $pdo->prepare(
          'INSERT INTO groups (career_id, semester)
          VALUES (:career_id, :semester)'
      );
      $stmt->execute([
          'career_id' => $idCareer,
          'semester' => $semester
      ]);

      response([
          'id' => (int) $pdo->lastInsertId(),
          'career_id' => $idCareer,
          'semester' => $semester
      ], 201);
      break;
    case 'PUT':
      if ($id === null) {
          response(['error' => 'Ingrese un id'], 400);
      }

      [$idCareer, $semester] = validateGroup(readJson());

      $stmt = $pdo->prepare(
          'UPDATE groups
          SET career_id = :career_id, semester = :semester
          WHERE id = :id'
      );
      $stmt->execute([
          'id' => $id,
          'career_id' => $idCareer,
          'semester' => $semester
      ]);

      if ($stmt->rowCount() === 0) {
          response(['error' => 'Grupo no encontrado'], 404);
      }

      response(['id' => $id, 'career_id' => $idCareer, 'semester' => $semester]);
      break;
    case 'DELETE':
      if ($id === null) {
          response(['error' => 'Ingrese un id'], 400);
      }
      $stmt = $pdo->prepare(
          'DELETE FROM groups
          WHERE id = :id'
      );
      $stmt->execute(['id' => $id]);
      
      if ($stmt->rowCount() === 0) {
          response(['error' => 'Grupo no encontrado'], 404);
      }

      http_response_code(204);
      exit;      
    default:
      response(['error' => 'Método no permitido'], 405);
  }
} catch (PDOException $e) {
  response(['error' => 'Ocurrió un error'], 500);
}