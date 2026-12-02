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
        'last_name' => $u['last_name'] ?? '',
        'email'     => $u['email'],
        'role'      => $u['role'] ?? 'USER',
        'group_id'  => isset($u['group_id']) ? (int) $u['group_id'] : null,
        'career_id' => isset($u['career_id']) ? (int) $u['career_id'] : null,
        'career'    => $u['career'] ?? '',
        'semester'  => $u['semester'] ?? null,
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

function requireAdmin(): array
{
    $u = loginAccess();
    if ($u['role'] !== 'ADMIN') {
        responder(['error' => 'No tienes permiso para esta acción'], 403);
    }
    return $u;
}