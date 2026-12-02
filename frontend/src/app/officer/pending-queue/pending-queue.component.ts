import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { LoanMoneyPipe } from '../../shared/money.pipe';
import { OfficerApplicationService } from '../officer-application.service';
import { OfficerQueueItem } from '../officer-application';

@Component({
  standalone: true,
  selector: 'app-pending-queue',
  imports: [CommonModule, RouterLink, LoanMoneyPipe],
  templateUrl: './pending-queue.component.html',
  styleUrl: './pending-queue.component.css',
})
export class PendingQueueComponent {
  private readonly service = inject(OfficerApplicationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);

  readonly loading = signal(true);
  readonly error = signal(false);
  readonly applications = signal<OfficerQueueItem[]>([]);
  readonly toast = signal<string>((this.router.getCurrentNavigation()?.extras.state?.['toast'] as string)
    ?? (history.state?.['toast'] as string)
    ?? '');

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(false);
    this.service.pending()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: applications => {
          this.applications.set(applications);
          this.loading.set(false);
        },
        error: (_error: HttpErrorResponse) => {
          this.loading.set(false);
          this.error.set(true);
        },
      });
  }
}
