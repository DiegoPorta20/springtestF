import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';

/**
 * Guard FUNCIONAL de ruta. Protege paginas que requieren estar logueado.
 * Si no hay sesion, en vez de dejar entrar devuelve un UrlTree que redirige al
 * login (mejor que navigate(): evita parpadeos y respeta el flujo del router).
 *
 * Lee la signal isAuthenticated() del AuthService: la fuente de verdad del
 * estado de sesion es unica.
 */
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isAuthenticated()) {
    return true;
  }
  return router.createUrlTree(['/login']);
};
