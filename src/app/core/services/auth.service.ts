import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import { API_BASE_URL } from '../config/api.config';
import { AuthResponse, CurrentUser, LoginRequest, RegisterRequest } from '../models/auth.model';

const TOKEN_KEY = 'shop.token';
const USER_KEY = 'shop.user';

/**
 * Servicio de autenticacion. Es el "cerebro" del estado de sesion.
 *
 * SIGNALS (estado reactivo):
 *  - `user` es una signal privada; su lectura publica es `currentUser`.
 *  - `isAuthenticated` e `isAdmin` son `computed`: se recalculan solos cuando
 *    cambia `user`, sin subscripciones manuales. La plantilla los lee como
 *    funciones (isAuthenticated()) y Angular actualiza la vista automaticamente.
 *
 * OBSERVABLES:
 *  - login() y register() devuelven Observable<AuthResponse> porque HttpClient
 *    es asincrono y basado en streams. Usamos `tap` para, como efecto lateral,
 *    guardar el token cuando la respuesta llega.
 *
 * Persistimos token y usuario en localStorage para sobrevivir a un refresh.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  // Estado privado (escritura) -> se expone solo lectura hacia afuera.
  private readonly user = signal<CurrentUser | null>(this.readUserFromStorage());

  /** Solo lectura: los componentes observan estas signals. */
  readonly currentUser = this.user.asReadonly();
  readonly isAuthenticated = computed(() => this.user() !== null);
  readonly isAdmin = computed(() => this.user()?.role === 'ADMIN');

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_BASE_URL}/auth/login`, request)
      .pipe(tap((response) => this.storeSession(response)));
  }

  register(request: RegisterRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${API_BASE_URL}/auth/register`, request)
      .pipe(tap((response) => this.storeSession(response)));
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.user.set(null); // al cambiar la signal, la UI reacciona sola
  }

  /** El interceptor lee el token de aqui para adjuntarlo a cada peticion. */
  token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  private storeSession(response: AuthResponse): void {
    const currentUser: CurrentUser = {
      email: response.email,
      fullName: response.fullName,
      role: response.role,
    };
    localStorage.setItem(TOKEN_KEY, response.token);
    localStorage.setItem(USER_KEY, JSON.stringify(currentUser));
    this.user.set(currentUser);
  }

  private readUserFromStorage(): CurrentUser | null {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as CurrentUser) : null;
  }
}
