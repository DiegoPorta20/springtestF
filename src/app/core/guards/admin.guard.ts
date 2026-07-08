import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';

/**
 * Guard de ROL. Solo deja pasar a usuarios ADMIN (por ejemplo, la pantalla de
 * crear productos). Si esta logueado pero no es admin, lo manda al catalogo;
 * si no esta logueado, al login.
 *
 * OJO: un guard es solo seguridad de UX. La seguridad REAL la impone el backend
 * (SecurityConfig con hasRole("ADMIN")). Nunca confies solo en el front.
 */
export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isAdmin()) {
    return true;
  }
  return router.createUrlTree([auth.isAuthenticated() ? '/products' : '/login']);
};
