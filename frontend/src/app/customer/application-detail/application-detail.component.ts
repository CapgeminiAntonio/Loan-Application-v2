import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CustomerApplicationDetail } from '../application-form/application-request';
import { LoanApplicationService } from '../application-form/loan-application.service';
import { LoanMoneyPipe } from '../../shared/money.pipe';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

@Component({
  standalone: true,
  selector: 'app-application-detail',
  imports: [CommonModule, RouterLink, LoanMoneyPipe, StatusBadgeComponent],
  templateUrl: './application-detail.component.html',
  styleUrl: './application-detail.component.css',
})
export class ApplicationDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly service = inject(LoanApplicationService);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(true);
  readonly notFound = signal(false);
  readonly error = signal(false);
  readonly application = signal<CustomerApplicationDetail | null>(null);
  private applicationId: number | null = null;

  constructor() {
    this.route.paramMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(params => {
        const id = Number(params.get('id'));
        if (!Number.isInteger(id)) {
          this.notFound.set(true);
          this.loading.set(false);
          return;
        }
        this.applicationId = id;
        this.load();
      });
  }

  load(): void {
    if (this.applicationId === null) return;
    this.loading.set(true);
    this.notFound.set(false);
    this.error.set(false);
    this.service.get(this.applicationId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: application => {
          this.application.set(application);
          this.loading.set(false);
        },
        error: (httpError: HttpErrorResponse) => {
          this.loading.set(false);
          this.application.set(null);
          if (httpError.status === 404) this.notFound.set(true);
          else this.error.set(true);
        },
      });
  }
}
