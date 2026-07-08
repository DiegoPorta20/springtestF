import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from './core/services/auth.service';

/**
 * Componente raiz = layout de la app (barra de navegacion + <router-outlet>).
 *
 * La navbar lee las SIGNALS del AuthService (currentUser, isAuthenticated): al
 * hacer login o logout, la barra se actualiza sola sin ningun subscribe.
 */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
})
export class App {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly currentUser = this.auth.currentUser;
  protected readonly isAuthenticated = this.auth.isAuthenticated;

  protected logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
