import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService, UserRole } from './auth.service';

export const roleGuard = (role: UserRole): CanActivateFn => () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.user()?.role === role) return true;
  if (auth.user()?.role === 'OFFICER') return router.createUrlTree(['/officer/queue']);
  return router.createUrlTree(['/customer/applications']);
};
