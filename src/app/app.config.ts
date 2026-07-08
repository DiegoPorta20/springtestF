import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';

/**
 * Configuracion raiz de la app (equivalente moderno al antiguo AppModule).
 *  - provideRouter: activa el enrutado con las rutas definidas.
 *  - provideHttpClient(withInterceptors(...)): registra HttpClient y engancha
 *    nuestro authInterceptor para que TODA peticion lleve el token JWT.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
  ],
};
