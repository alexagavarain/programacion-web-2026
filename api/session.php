<?php
require __DIR__ . '/auth.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    response(['error' => 'Método no permitido'], 405);
}

response(loginAccess());