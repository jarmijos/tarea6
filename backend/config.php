<?php
 
// Permite solicitudes únicamente desde Angular (http://localhost:4200).
function configurarCors(): void
{
    $origenPermitido = 'http://localhost:4200';
    $origen = $_SERVER['HTTP_ORIGIN'] ?? '';

    if ($origen === $origenPermitido) {
        header("Access-Control-Allow-Origin: $origenPermitido");
        header('Access-Control-Allow-Credentials: true');
        header('Vary: Origin');
    }

    header('Access-Control-Allow-Methods: POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    header('Content-Type: application/json; charset=utf-8');

    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

/**
 * Inicia la sesión PHP con una cookie HttpOnly.
 * SameSite=Lax es suficiente porque frontend y backend comparten el host
 * "localhost" (solo cambia el puerto).
 */
function iniciarSesion(): void
{
    session_set_cookie_params([
        'httponly' => true,
        'secure' => false,
        'samesite' => 'Lax',
        'path' => '/',
    ]);

    session_start();
}

/** Envía una respuesta JSON con el código HTTP indicado y termina. */
function responderJson(array $datos, int $estado = 200): void
{
    http_response_code($estado);
    echo json_encode($datos, JSON_UNESCAPED_UNICODE);
    exit;
}

/** Lee el cuerpo de la petición y lo decodifica como JSON. */
function leerEntradaJson(): array
{
    $contenido = file_get_contents('php://input');
    $datos = json_decode($contenido ?: '', true);

    return is_array($datos) ? $datos : [];
}

configurarCors();
