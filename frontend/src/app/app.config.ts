import { ApplicationConfig } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';

// Configuración global de la aplicación standalone.
// - provideHttpClient(): habilita HttpClient para llamar al backend PHP.
// - provideRouter(routes): activa la navegación entre login y dashboard.
export const appConfig: ApplicationConfig = {
  providers: [provideHttpClient(), provideRouter(routes)],
};
