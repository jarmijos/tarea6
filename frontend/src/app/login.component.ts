import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

/**
 * Pantalla de inicio de sesión.
 * Usa FormsModule (ngModel) para el formulario y Bootstrap para los estilos.
 */
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="row justify-content-center">
      <div class="col-12 col-sm-9 col-md-6 col-lg-4">
        <section class="card border-0 shadow-sm">
          <div class="card-body p-4">
            <h1 class="h3 mb-4 text-center">Iniciar sesión</h1>

            <!-- Mensaje de error de credenciales o de conexión. -->
            <div *ngIf="mensaje" class="alert alert-danger" role="alert">
              {{ mensaje }}
            </div>
            <!-- Mensaje informativo (por ejemplo, al cerrar sesión). -->
            <div *ngIf="mensajeInformativo" class="alert alert-info" role="status">
              {{ mensajeInformativo }}
            </div>

            <form (ngSubmit)="iniciarSesion()" #formulario="ngForm">
              <div class="mb-3">
                <label for="usuario" class="form-label">Usuario</label>
                <input
                  id="usuario"
                  name="usuario"
                  class="form-control"
                  [(ngModel)]="usuario"
                  required
                  autocomplete="username">
              </div>

              <div class="mb-4">
                <label for="contrasena" class="form-label">Contraseña</label>
                <input
                  id="contrasena"
                  name="contrasena"
                  type="password"
                  class="form-control"
                  [(ngModel)]="contrasena"
                  required
                  autocomplete="current-password">
              </div>

              <!-- El botón se deshabilita si el formulario está vacío o hay una petición en curso. -->
              <button
                type="submit"
                class="btn btn-primary w-100"
                [disabled]="formulario.invalid || cargando">
                {{ cargando ? 'Ingresando...' : 'Ingresar' }}
              </button>
            </form>

            <p class="form-text mt-3 mb-0 text-center">
              Usuario: admin · Contraseña: 1234
            </p>
          </div>
        </section>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  usuario = '';
  contrasena = '';
  mensaje = '';
  // Recoge un mensaje enviado por navegación desde el dashboard.
  mensajeInformativo = history.state?.mensaje ?? '';
  cargando = false;

  /**
   * Envía las credenciales al backend.
   * Si la respuesta es correcta guarda el usuario en localStorage
   * y navega al dashboard; si falla muestra el mensaje de error.
   */
  iniciarSesion(): void {
    this.mensaje = '';
    this.cargando = true;

    this.authService.iniciarSesion(this.usuario, this.contrasena).subscribe({
      next: (respuesta) => {
        if (!respuesta.success) {
          this.mensaje = respuesta.mensaje ?? 'No se pudo iniciar sesión.';
          this.cargando = false;
          return;
        }

        // La sesión PHP ya está creada; guardamos el usuario en el navegador.
        this.authService.guardarUsuario(respuesta.usuario);
        void this.router.navigateByUrl('/dashboard');
      },
      error: (error: unknown) => {
        // Si el backend devuelve 401, muestra su mensaje; si no responde, avisa.
        this.mensaje = error instanceof HttpErrorResponse
          ? error.error?.mensaje ?? 'No se pudo conectar con el servidor PHP.'
          : 'Ocurrió un error inesperado.';
        this.cargando = false;
      },
    });
  }
}
