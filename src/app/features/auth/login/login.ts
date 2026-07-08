import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';

/**
 * Pantalla de login.
 *
 * - Reactive Forms (FormBuilder + Validators): definimos el formulario y sus
 *   reglas en el TS, no en el HTML. Es tipado, testeable y escala mejor.
 * - SIGNALS para el estado de la vista: `loading` (deshabilita el boton) y
 *   `error` (mensaje). La plantilla las lee como funciones.
 * - OBSERVABLE: auth.login() se consume con subscribe(); en `next` navegamos,
 *   en `error` mostramos el mensaje.
 */
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => this.router.navigate(['/products']),
      error: (err) => {
        this.error.set(err?.error?.message ?? 'No se pudo iniciar sesion');
        this.loading.set(false);
      },
    });
  }
}
