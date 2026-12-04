import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

// Punto de entrada de Angular 17 con componentes standalone.
// Arranca el componente raíz usando la configuración global (router y HttpClient).
bootstrapApplication(AppComponent, appConfig).catch((error: unknown) => {
  console.error('No se pudo iniciar la aplicación.', error);
});
