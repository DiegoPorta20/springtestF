import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';

/**
 * Rutas de la app. Usamos LAZY LOADING con loadComponent: cada pantalla se
 * descarga solo cuando el usuario navega a ella (bundles mas pequeños y arranque
 * mas rapido).
 *
 * Las rutas protegidas declaran canActivate: [authGuard]. El guard decide si se
 * puede entrar (basandose en la signal de sesion del AuthService).
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'products' },

  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register/register').then((m) => m.Register),
  },
  {
    path: 'products',
    loadComponent: () => import('./features/products/products').then((m) => m.Products),
  },
  {
    path: 'orders',
    canActivate: [authGuard], // requiere sesion
    loadComponent: () => import('./features/orders/orders').then((m) => m.Orders),
  },

  { path: '**', redirectTo: 'products' },
];
