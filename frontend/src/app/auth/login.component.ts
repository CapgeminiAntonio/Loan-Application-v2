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
      <section class="login-shell" aria-label="Sign in to Loan Application">
        <aside class="brand-panel">
          <div class="brand-mark" aria-hidden="true">LA</div>
          <div>
            <p class="eyebrow">Loan Application</p>
            <h2>Borrow with clarity.</h2>
            <p class="brand-copy">A simple, secure place to submit and track your loan application.</p>
          </div>
        </aside>

        <div class="form-panel">
          <div class="mobile-brand">
            <div class="brand-mark" aria-hidden="true">LA</div>
            <span>Loan Application</span>
          </div>
          <div class="form-heading">
            <p class="eyebrow">Welcome back</p>
            <h1>Sign in to your account</h1>
          </div>
          <form [formGroup]="form" (ngSubmit)="submit()">
            <div class="field">
              <label for="username">Username</label>
              <input id="username" formControlName="username" autocomplete="username" placeholder="Enter your username" />
            </div>
            <div class="field">
              <label for="password">Password</label>
              <input id="password" type="password" formControlName="password" autocomplete="current-password" placeholder="Enter your password" />
            </div>
            @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
            <button type="submit" [disabled]="form.invalid || saving()">
              @if (saving()) {
                <span class="spinner" aria-hidden="true"></span>
                Signing in...
              } @else {
                Sign in
              }
            </button>
          </form>
        </div>
      </section>
    </main>
  `,
  styles: `
    :host { display:block; }
    .login {
      min-height:100dvh;
      display:grid;
      place-items:center;
      padding:1.5rem;
      background:
        radial-gradient(circle at 10% 10%, rgba(96,165,250,.18), transparent 22rem),
        linear-gradient(135deg,#eef4ff 0%,#f8fafc 55%,#edf5f1 100%);
    }
    .login-shell {
      width:min(960px,100%);
      min-height:590px;
      display:grid;
      grid-template-columns:minmax(300px,.95fr) minmax(380px,1.05fr);
      overflow:hidden;
      background:white;
      border:1px solid rgba(148,163,184,.22);
      border-radius:24px;
      box-shadow:0 24px 60px rgba(30,64,175,.14),0 4px 16px rgba(15,23,42,.05);
    }
    .brand-panel {
      display:flex;
      flex-direction:column;
      justify-content:space-between;
      padding:3rem;
      color:white;
      background:
        linear-gradient(145deg,rgba(30,64,175,.08),rgba(14,116,144,.18)),
        linear-gradient(135deg,#1e3a8a 0%,#1d4ed8 58%,#0f766e 100%);
    }
    .brand-mark {
      width:48px;
      height:48px;
      display:grid;
      place-items:center;
      border-radius:14px;
      color:#1e3a8a;
      background:white;
      box-shadow:0 10px 24px rgba(15,23,42,.14);
    }
    .brand-mark { font-size:.9rem; font-weight:900; letter-spacing:-.04em; }
    .eyebrow { margin:0 0 .75rem; text-transform:uppercase; letter-spacing:.14em; font-size:.72rem; font-weight:800; }
    .brand-panel h2 { max-width:390px; margin:0; font-size:clamp(2.4rem,5vw,4.2rem); line-height:.98; letter-spacing:-.055em; }
    .brand-copy { max-width:390px; margin:1.25rem 0 0; color:#dbeafe; font-size:1.05rem; line-height:1.7; }
    .form-panel { display:flex; flex-direction:column; justify-content:center; padding:clamp(2rem,6vw,4.5rem); }
    .mobile-brand { display:none; }
    .form-heading { margin-bottom:2rem; }
    .form-heading .eyebrow { color:#2563eb; }
    h1 { margin:0; color:#162033; font-size:clamp(1.75rem,3vw,2.35rem); line-height:1.15; letter-spacing:-.035em; }
    form { display:grid; gap:1.1rem; }
    .field { display:grid; gap:.5rem; }
    label { color:#344054; font-size:.88rem; font-weight:750; }
    input {
      width:100%;
      height:50px;
      padding:.75rem 1rem;
      color:#172033;
      border:1px solid #d5deea;
      border-radius:10px;
      outline:none;
      background:#fbfdff;
      transition:border-color .16s ease,box-shadow .16s ease,background .16s ease;
    }
    input::placeholder { color:#98a2b3; }
    input:focus { border-color:#3b82f6; background:white; box-shadow:0 0 0 4px rgba(59,130,246,.11); }
    button {
      height:50px;
      display:inline-flex;
      align-items:center;
      justify-content:center;
      gap:.65rem;
      margin-top:.35rem;
      border:0;
      border-radius:10px;
      color:white;
      background:#1d4ed8;
      font-weight:800;
      box-shadow:0 8px 18px rgba(37,99,235,.18);
    }
    button:not(:disabled):hover { background:#1e40af; transform:translateY(-1px); box-shadow:0 10px 22px rgba(37,99,235,.24); }
    button:disabled { cursor:not-allowed; opacity:.58; box-shadow:none; }
    .error {
      margin:-.2rem 0 0;
      padding:.75rem .85rem;
      border:1px solid #fecaca;
      border-radius:8px;
      color:#b42318;
      background:#fff1f2;
      font-size:.88rem;
    }
    .spinner { width:16px; height:16px; border:2px solid rgba(255,255,255,.45); border-top-color:white; border-radius:50%; animation:spin .7s linear infinite; }
    @keyframes spin { to { transform:rotate(360deg); } }
    @media (max-width:760px) {
      .login { padding:0; background:white; }
      .login-shell { min-height:100dvh; display:block; border:0; border-radius:0; box-shadow:none; }
      .brand-panel { display:none; }
      .form-panel { min-height:100dvh; justify-content:flex-start; padding:2rem 1.25rem; }
      .mobile-brand { display:flex; align-items:center; gap:.75rem; margin-bottom:clamp(3rem,10vh,5rem); color:#1e293b; font-weight:850; }
      .mobile-brand .brand-mark { width:42px; height:42px; color:white; background:#1d4ed8; box-shadow:0 8px 18px rgba(37,99,235,.18); }
    }
    @media (prefers-reduced-motion:reduce) { button,.spinner { transition:none; animation:none; } }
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
