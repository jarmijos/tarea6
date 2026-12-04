import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom, Observable } from 'rxjs';

/** Respuesta que devuelve backend/login.php. */
interface LoginResponse {
  success: boolean;
  usuario: string;
  mensaje?: string;
}

/** Respuesta que devuelve backend/validar.php. */
interface ValidationResponse {
  valido: boolean;
}

/**
 * Servicio central de autenticación.
 * Se encarga de hablar con el backend PHP y de guardar el usuario
 * en localStorage para mantener la sesión en el navegador.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  // URL base del backend PHP (php -S localhost:8000 -t backend).
  private readonly apiUrl = 'http://localhost:8000';

  // Clave usada en localStorage.
  private readonly storageKey = 'usuario';

  /**
   * Envía usuario y contraseña a login.php.
   * withCredentials permite que el navegador guarde y reenvíe la cookie
   * de sesión PHP (PHPSESSID).
   */
  iniciarSesion(usuario: string, contrasena: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(
      `${this.apiUrl}/login.php`,
      { usuario, contrasena },
      { withCredentials: true },
    );
  }

  /**
   * Se ejecuta al iniciar o recargar la aplicación.
   * Si hay un usuario en localStorage, llama a validar.php para comprobar
   * que la sesión PHP sigue activa. Si no es válida, limpia el localStorage.
   */
  async restaurarSesion(): Promise<{ usuario: string | null; error: boolean }> {
    const usuario = this.obtenerUsuario();

    // No hay sesión guardada: no hace falta llamar al backend.
    if (!usuario) {
      return { usuario: null, error: false };
    }

    try {
      const respuesta = await firstValueFrom(
        this.http.post<ValidationResponse>(
          `${this.apiUrl}/validar.php`,
          { usuario },
          { withCredentials: true },
        ),
      );

      if (respuesta.valido) {
        return { usuario, error: false };
      }

      // El servidor dice que la sesión ya no es válida.
      this.cerrarSesionLocal();
      return { usuario: null, error: false };
    } catch (error: unknown) {
      // Si el backend no responde, se cierra la sesión local y se avisa.
      this.cerrarSesionLocal();

      if (error instanceof HttpErrorResponse) {
        return { usuario: null, error: true };
      }

      throw error;
    }
  }

  /** Devuelve el usuario guardado en localStorage (o null). */
  obtenerUsuario(): string | null {
    return localStorage.getItem(this.storageKey);
  }

  /** Guarda el usuario en localStorage después de un login correcto. */
  guardarUsuario(usuario: string): void {
    localStorage.setItem(this.storageKey, usuario);
  }

  /** Borra únicamente la sesión del navegador. */
  cerrarSesionLocal(): void {
    localStorage.removeItem(this.storageKey);
  }

  /** Pide a logout.php que destruya la sesión PHP del servidor. */
  cerrarSesionServidor(): Observable<void> {
    return this.http.post<void>(
      `${this.apiUrl}/logout.php`,
      {},
      { withCredentials: true },
    );
  }
}
