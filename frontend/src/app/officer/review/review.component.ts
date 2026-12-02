import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LoanMoneyPipe } from '../../shared/money.pipe';
import { StatusBadgeComponent } from '../../shared/status-badge.component';
import { ApiError } from '../../core/api-error';
import { OfficerApplicationDetail } from '../officer-application';
import { OfficerApplicationService } from '../officer-application.service';

@Component({
  standalone: true,
  selector: 'app-review',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, LoanMoneyPipe, StatusBadgeComponent],
  templateUrl: './review.component.html',
  styleUrl: './review.component.css',
})
export class ReviewComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(OfficerApplicationService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly notFound = signal(false);
  readonly error = signal(false);
  readonly conflict = signal(false);
  readonly rejectReasonError = signal('');
  readonly application = signal<OfficerApplicationDetail | null>(null);
  private applicationId: number | null = null;

  readonly form = this.fb.nonNullable.group({
    note: ['', Validators.maxLength(1000)],
  });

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
    this.conflict.set(false);
    this.rejectReasonError.set('');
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

  approve(): void {
    this.submitDecision('APPROVED');
  }

  reject(): void {
    const note = this.form.controls.note.value.trim();
    if (!note) {
      this.rejectReasonError.set('A reason is required when rejecting.');
      this.form.controls.note.markAsTouched();
      this.focusNote();
      return;
    }
    this.submitDecision('REJECTED');
  }

  backToQueue(): void {
    void this.router.navigate(['/officer/queue']);
  }

  private submitDecision(decision: 'APPROVED' | 'REJECTED'): void {
    if (this.applicationId === null || this.saving()) return;
    if (this.form.invalid) {
      this.form.controls.note.markAsTouched();
      this.focusNote();
      return;
    }

    const rawNote = this.form.controls.note.value.trim();
    const note = decision === 'REJECTED' ? rawNote : (rawNote || null);
    this.saving.set(true);
    this.error.set(false);
    this.conflict.set(false);
    this.rejectReasonError.set('');
    this.form.controls.note.setErrors(null);

    this.service.decide(this.applicationId, { decision, note })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: application => {
          this.saving.set(false);
          void this.router.navigate(['/officer/queue'], {
            state: {
              toast: `Application ${application.reference} ${decision === 'APPROVED' ? 'approved' : 'rejected'}`,
            },
          });
        },
        error: (httpError: HttpErrorResponse) => {
          this.saving.set(false);
          if (httpError.status === 409) {
            this.conflict.set(true);
            return;
          }
          if (httpError.status === 404) {
            this.notFound.set(true);
            return;
          }
          if (httpError.status === 400) {
            const apiError = httpError.error as ApiError;
            const noteError = apiError.fieldErrors?.find(field => field.field === 'note');
            if (noteError) {
              this.form.controls.note.setErrors({ server: noteError.message });
              this.focusNote();
            } else {
              this.error.set(true);
            }
            return;
          }
          this.error.set(true);
        },
      });
  }

  private focusNote(): void {
    queueMicrotask(() => document.getElementById('decision-note')?.focus());
  }
}
