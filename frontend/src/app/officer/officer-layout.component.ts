import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  standalone: true,
  selector: 'app-officer-layout',
  imports: [RouterOutlet, RouterLink],
  template: `
    <header class="officer-nav">
      <a class="brand" routerLink="/officer/queue">Loan Officer</a>
      <nav aria-label="Officer navigation">
        <a routerLink="/officer/queue">Queue</a>
        <button type="button" (click)="logout()">Logout</button>
      </nav>
    </header>
    <router-outlet />
  `,
  styles: `
    :host { display:block; min-height:100dvh; }
    .officer-nav { display:flex; align-items:center; justify-content:space-between; padding:.75rem 1.25rem; background:#172554; color:white; }
    .officer-nav a, .officer-nav button { color:white; }
    nav { display:flex; align-items:center; gap:1rem; }
    nav a { text-decoration:none; }
    button { border:1px solid #93c5fd; background:transparent; border-radius:.35rem; padding:.45rem .75rem; cursor:pointer; }
  `,
})
export class OfficerLayoutComponent {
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
