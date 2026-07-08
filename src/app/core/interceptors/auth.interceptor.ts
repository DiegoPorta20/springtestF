import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

import { AuthService } from '../services/auth.service';

/**
 * Interceptor FUNCIONAL (la forma moderna en Angular, sin clases). Se ejecuta en
 * CADA peticion HTTP y hace dos cosas:
 *
 *  1. Si hay token, clona la request y le añade la cabecera
 *     "Authorization: Bearer <token>". Asi no tenemos que acordarnos de
 *     ponerla en cada servicio: es transversal.
 *     (Las requests son inmutables en Angular; por eso se CLONA.)
 *
 *  2. Si el backend responde 401 (token invalido/expirado), cierra la sesion y
 *     redirige al login. Manejo de errores centralizado.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.token();

  const authorizedReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authorizedReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        auth.logout();
        router.navigate(['/login']);
      }
      return throwError(() => error);
    }),
  );
};
