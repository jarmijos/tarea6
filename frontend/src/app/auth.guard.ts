import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';

// Guard funcional (Angular 17).
// Comprueba que exista un usuario en localStorage antes de permitir
// entrar al dashboard. Si no existe, devuelve una redirección a /login.
export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.obtenerUsuario()
    ? true
    : router.createUrlTree(['/login']);
};
