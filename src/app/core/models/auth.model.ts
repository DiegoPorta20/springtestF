/** Modelos (interfaces TypeScript) que reflejan el contrato JSON del backend. */

export type Role = 'USER' | 'ADMIN';

/** Lo que devuelve /api/auth/login y /api/auth/register. */
export interface AuthResponse {
  token: string;
  tokenType: string; // "Bearer"
  email: string;
  fullName: string;
  role: Role;
}

/** Usuario autenticado que guardamos en el estado de la app (sin el token). */
export interface CurrentUser {
  email: string;
  fullName: string;
  role: Role;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
}
