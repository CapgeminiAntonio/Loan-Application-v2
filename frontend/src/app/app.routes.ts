import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { roleGuard } from './core/role.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./auth/login.component').then(m => m.LoginComponent) },
  {
    path: 'customer/applications',
    canActivate: [authGuard, roleGuard('CUSTOMER')],
    loadComponent: () => import('./customer/application-list/application-list.component')
      .then(m => m.ApplicationListComponent),
  },
  {
    path: 'customer/applications/new',
    canActivate: [authGuard, roleGuard('CUSTOMER')],
    loadComponent: () => import('./customer/application-form/application-form.component')
      .then(m => m.ApplicationFormComponent),
  },
  {
    path: 'customer/applications/:id',
    canActivate: [authGuard, roleGuard('CUSTOMER')],
    loadComponent: () => import('./customer/application-detail/application-detail.component')
      .then(m => m.ApplicationDetailComponent),
  },
  {
    path: 'officer',
    canActivate: [authGuard, roleGuard('OFFICER')],
    loadComponent: () => import('./officer/officer-layout.component')
      .then(m => m.OfficerLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'queue' },
      {
        path: 'queue',
        loadComponent: () => import('./officer/pending-queue/pending-queue.component')
          .then(m => m.PendingQueueComponent),
      },
      {
        path: 'applications/:id',
        loadComponent: () => import('./officer/review/review.component')
          .then(m => m.ReviewComponent),
      },
    ],
  },
  { path: '', redirectTo: 'customer/applications', pathMatch: 'full' },
  { path: '**', redirectTo: 'customer/applications' },
];
