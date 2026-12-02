<?php
require_once __DIR__ . '/helpers.php';

function login(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    session_set_cookie_params([
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function openSession(array $u): array
{
    login();
    session_regenerate_id(true);
    $_SESSION['user'] = [
        'id'        => (int) $u['id'],
        'name'      => $u['name'],
        'last_name' => $u['last_name'],
        'email'     => $u['email'],
        'group_id'  => (int) $u['group_id'],
        'career_id' => (int) $u['career_id'],
        'career'    => $u['career'],
        'semester'  => $u['semester'],
    ];
    return $_SESSION['user'];
}

function currentUser(): ?array
{
    login();
    return $_SESSION['user'] ?? null;
}

function loginAccess(): array
{
    $u = currentUser();
    if ($u === null) {
        response(['error' => 'Debes iniciar sesión'], 401);
    }
    return $u;
}

function adminAccess(): array
{
    // $u = loginAccess();
    // if ($u['rol'] !== 'admin') {
    //     responder(['error' => 'No tienes permiso para esta acción'], 403);
    // }
    // return $u;
}