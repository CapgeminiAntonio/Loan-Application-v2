import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { CustomerApplicationSummary } from '../application-form/application-request';
import { LoanApplicationService } from '../application-form/loan-application.service';
import { LoanMoneyPipe } from '../../shared/money.pipe';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

@Component({
  standalone: true,
  selector: 'app-application-list',
  imports: [CommonModule, RouterLink, LoanMoneyPipe, StatusBadgeComponent],
  templateUrl: './application-list.component.html',
  styleUrl: './application-list.component.css',
})
export class ApplicationListComponent {
  private readonly service = inject(LoanApplicationService);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(true);
  readonly error = signal(false);
  readonly applications = signal<CustomerApplicationSummary[]>([]);

  constructor() {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(false);
    this.service.list()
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
