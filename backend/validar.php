<?php
 
require_once __DIR__ . '/config.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST, OPTIONS');
    responderJson(['valido' => false, 'mensaje' => 'Método no permitido.'], 405);
}

$datos = leerEntradaJson();
$usuario = $datos['usuario'] ?? '';

if (!is_string($usuario) || $usuario === '') {
    responderJson(['valido' => false], 400);
}

iniciarSesion();
$valido = isset($_SESSION['usuario'])
    && $_SESSION['usuario'] === $usuario
    && $_SESSION['usuario'] === 'admin';

responderJson(['valido' => $valido]);
