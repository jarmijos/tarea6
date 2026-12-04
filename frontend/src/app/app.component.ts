import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { AuthService } from './auth.service';

/**
 * Componente raíz.
 * Antes de mostrar cualquier pantalla valida la sesión con el backend,
 * para que al recargar la página se restaure el dashboard si corresponde.
 */
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  template: `
    <main *ngIf="lista" class="container py-5">
      <div *ngIf="errorValidacion" class="alert alert-warning mx-auto" role="alert">
        No se pudo validar la sesión. Comprueba que el backend PHP esté iniciado
        y vuelve a iniciar sesión.
      </div>
      <router-outlet></router-outlet>
    </main>
    <div *ngIf="!lista" class="container py-5 text-center" aria-live="polite">
      Validando sesión...
    </div>
  `,
})
export class AppComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  // lista = true cuando ya se validó la sesión y se puede mostrar la ruta.
  lista = false;
  errorValidacion = false;

  // Al arrancar la app se consulta validar.php y se navega a la pantalla correcta.
  async ngOnInit(): Promise<void> {
    const resultado = await this.authService.restaurarSesion();
    this.errorValidacion = resultado.error;
    await this.router.navigateByUrl(resultado.usuario ? '/dashboard' : '/login');
    this.lista = true;
  }
}
