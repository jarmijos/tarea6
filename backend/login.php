<?php
 
require_once __DIR__ . '/config.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST, OPTIONS');
    responderJson(['success' => false, 'mensaje' => 'Método no permitido.'], 405);
}

$datos = leerEntradaJson();
$usuario = $datos['usuario'] ?? '';
$contrasena = $datos['contrasena'] ?? '';

if (!is_string($usuario) || !is_string($contrasena)) {
    responderJson(['success' => false, 'mensaje' => 'Datos inválidos.'], 400);
}

// Credenciales fijas únicamente para el ejercicio académico.
if ($usuario !== 'admin' || $contrasena !== '1234') {
    responderJson(['success' => false, 'mensaje' => 'Usuario o contraseña incorrectos.'], 401);
}

iniciarSesion();
session_regenerate_id(true);
$_SESSION['usuario'] = $usuario;

responderJson(['success' => true, 'usuario' => $usuario]);
