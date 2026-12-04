import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

/**
 * Pantalla de bienvenida (dashboard).
 * Solo se puede acceder si el guard encontró un usuario en localStorage.
 */
@Component({
  selector: 'app-dashboard',
  standalone: true,
  template: `
    <div class="row justify-content-center">
      <div class="col-12 col-md-8 col-lg-6">
        <section class="card border-0 shadow-sm text-center">
          <div class="card-body p-5">
            <h1 class="h3 mb-3">Bienvenido {{ usuario }}</h1>
            <p class="text-secondary mb-4">Has iniciado sesión correctamente.</p>
            <button type="button" class="btn btn-outline-danger" (click)="cerrarSesion()">
              Cerrar sesión
            </button>
          </div>
        </section>
      </div>
    </div>
  `,
})
export class DashboardComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  // Usuario guardado en localStorage tras el login.
  readonly usuario = this.authService.obtenerUsuario() ?? '';

  /**
   * Cierra la sesión en el servidor y en el navegador.
   * Si el servidor no responde, igualmente limpia localStorage
   * para que el usuario pueda volver al login.
   */
  cerrarSesion(): void {
    this.authService.cerrarSesionServidor().subscribe({
      next: () => this.finalizarCierre(),
      error: () => {
        this.finalizarCierre(
          'Se cerró la sesión local, pero no se pudo contactar al servidor.',
        );
      },
    });
  }

  private finalizarCierre(mensaje?: string): void {
    this.authService.cerrarSesionLocal();
    void this.router.navigate(['/login'], {
      state: mensaje ? { mensaje } : undefined,
    });
  }
}
