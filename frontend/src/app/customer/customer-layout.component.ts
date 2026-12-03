import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  standalone: true,
  selector: 'app-customer-layout',
  imports: [RouterOutlet],
  template: `
    <header class="customer-nav">
      <span class="brand">Loan Application</span>
      <nav aria-label="Customer navigation">
        <button class="app-button app-button--secondary" type="button" (click)="logout()">Log out</button>
      </nav>
    </header>
    <router-outlet />
  `,
  styles: `
    :host { display:block; min-height:100dvh; }
    .customer-nav { min-height:68px; display:flex; align-items:center; justify-content:space-between; gap:1rem; padding:.75rem clamp(1rem,4vw,3rem); background:white; border-bottom:1px solid #e8edf4; color:#172033; box-shadow:0 4px 18px rgba(15,23,42,.06); }
    .brand { font-size:1.05rem; font-weight:850; letter-spacing:-.01em; text-decoration:none; }
    nav { display:flex; align-items:center; gap:.35rem; }
  `,
})
export class CustomerLayoutComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  logout(): void {
    this.auth.logout().subscribe({
      next: () => void this.router.navigate(['/login']),
      error: () => {
        this.auth.clear();
        void this.router.navigate(['/login']);
      },
    });
  }
}
