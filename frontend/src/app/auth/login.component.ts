import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <main class="login">
      <section>
        <h1>Loan Application</h1>
        <form [formGroup]="form" (ngSubmit)="submit()">
          <label for="username">Username</label>
          <input id="username" formControlName="username" autocomplete="username" />
          <label for="password">Password</label>
          <input id="password" type="password" formControlName="password" autocomplete="current-password" />
          @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
          <button type="submit" [disabled]="form.invalid || saving()">Sign in</button>
        </form>
      </section>
    </main>
  `,
  styles: `
    .login { min-height: 100dvh; display:grid; place-items:center; }
    section { width:min(420px, calc(100% - 2rem)); padding:2rem; background:white; border-radius:.75rem; box-shadow:0 8px 30px #dbe3f0; }
    form { display:grid; gap:.5rem; }
    input { padding:.75rem; border:1px solid #aeb8ca; border-radius:.35rem; }
    button { margin-top:.75rem; padding:.75rem; border:0; border-radius:.35rem; background:#2457b3; color:white; }
    button:disabled { opacity:.55; }
    .error { color:#b42318; }
  `,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly saving = signal(false);
  readonly error = signal('');

  readonly form = this.fb.nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  submit(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    this.error.set('');
    const value = this.form.getRawValue();
    this.auth.login(value.username, value.password).subscribe({
      next: () => {
        this.auth.setUserFromMe().subscribe({
          next: freshUser => {
            this.saving.set(false);
            void this.router.navigate([freshUser.role === 'CUSTOMER'
              ? '/customer/applications'
              : '/officer/queue']);
          },
          error: () => { this.saving.set(false); },
        });
      },
      error: () => {
        this.saving.set(false);
        this.error.set('Invalid username or password.');
      },
    });
  }
}
