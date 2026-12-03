import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, ElementRef, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiError } from '../../core/api-error';
import { LOAN_RULES } from '../loan-rules';
import { CustomerApplicationDetail, LoanApplicationRequest } from './application-request';
import { LoanApplicationService } from './loan-application.service';

function cents(value: string): bigint | null {
  if (!/^\d+(?:\.\d{1,2})?$/.test(value.trim())) return null;
  const [whole, fraction = ''] = value.trim().split('.');
  return BigInt(whole) * 100n + BigInt((fraction + '00').slice(0, 2));
}

export function moneyValidator(min: string, max: string, positiveOnly = false): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = String(control.value ?? '').trim();
    if (!value) return { required: true };
    if (!/^\d+(?:\.\d{1,2})?$/.test(value)) return { moneyFormat: true };
    const amount = cents(value);
    const minimum = cents(min);
    const maximum = cents(max);
    if (amount === null || minimum === null || maximum === null) return { moneyFormat: true };
    if (positiveOnly ? amount <= minimum : amount < minimum) return { range: true };
    if (amount > maximum) return { range: true };
    return null;
  };
}

@Component({
  standalone: true,
  selector: 'app-application-form',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './application-form.component.html',
  styleUrl: './application-form.component.css',
})
export class ApplicationFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(LoanApplicationService);
  private readonly elementRef = inject(ElementRef);

  readonly LOAN_RULES = LOAN_RULES;
  readonly saving = signal(false);
  readonly retryableError = signal(false);
  readonly conflictError = signal(false);
  readonly success = signal<CustomerApplicationDetail | null>(null);

  private idempotencyKey: string | null = null;
  private payloadSnapshot: string | null = null;

  readonly form = this.fb.nonNullable.group({
    amount: ['', moneyValidator(LOAN_RULES.amount.min, LOAN_RULES.amount.max)],
    termMonths: [null as number | null, [Validators.required]],
    purpose: [null as (typeof LOAN_RULES.purposes)[number] | null, Validators.required],
    employmentStatus: [null as (typeof LOAN_RULES.employmentStatuses)[number] | null, Validators.required],
    monthlyIncome: ['', moneyValidator('0.01', LOAN_RULES.monthlyIncome.max, true)],
  });

  constructor() {
    this.form.valueChanges.subscribe(() => {
      if (!this.payloadSnapshot) return;
      const current = JSON.stringify(this.buildPayload());
      if (current !== this.payloadSnapshot) {
        this.idempotencyKey = null;
        this.payloadSnapshot = null;
      }
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.focusFirstInvalidControl();
      return;
    }

    this.clearServerErrors();
    this.retryableError.set(false);
    this.conflictError.set(false);
    this.success.set(null);
    this.saving.set(true);

    const payload = this.buildPayload();
    const snapshot = JSON.stringify(payload);
    if (!this.idempotencyKey || this.payloadSnapshot !== snapshot) {
      this.idempotencyKey = this.createIdempotencyKey();
      this.payloadSnapshot = snapshot;
    }

    this.service.submit(payload, this.idempotencyKey).subscribe({
      next: detail => {
        this.saving.set(false);
        this.success.set(detail);
        this.idempotencyKey = null;
        this.payloadSnapshot = null;
      },
      error: (error: HttpErrorResponse) => {
        this.saving.set(false);
        if (error.status === 400) this.mapValidationErrors(error);
        if (error.status === 409) {
          const apiError = error.error as ApiError;
          if (apiError?.code === 'IDEMPOTENCY_KEY_REUSED') {
            this.idempotencyKey = null;
            this.payloadSnapshot = null;
            this.conflictError.set(true);
          }
        }
        if (error.status === 0 || error.status === 503 || error.status >= 500) {
          this.retryableError.set(true);
        }
      },
    });
  }

  retry(): void {
    this.submit();
  }

  submitAnother(): void {
    this.form.reset();
    this.idempotencyKey = null;
    this.payloadSnapshot = null;
    this.success.set(null);
    this.retryableError.set(false);
    this.conflictError.set(false);
  }

  showError(controlName: string): string {
    const control = this.form.controls[controlName as keyof typeof this.form.controls];
    if (!control?.touched && !control?.dirty) return '';
    if (control.errors?.['required']) return 'This field is required.';
    if (control.errors?.['moneyFormat']) return 'Enter a number with at most 2 decimal places.';
    if (control.errors?.['range']) {
      return controlName === 'amount'
        ? 'Amount must be between 1,000.00 and 50,000.00.'
        : 'Monthly income must be greater than 0 and at most 1,000,000.00.';
    }
    if (control.errors?.['server']) return String(control.errors['server']);
    return '';
  }

  private buildPayload(): LoanApplicationRequest {
    const value = this.form.getRawValue();
    return {
      amount: value.amount.trim(),
      termMonths: value.termMonths as number,
      purpose: value.purpose as LoanApplicationRequest['purpose'],
      employmentStatus: value.employmentStatus as LoanApplicationRequest['employmentStatus'],
      monthlyIncome: value.monthlyIncome.trim(),
    };
  }

  private mapValidationErrors(error: HttpErrorResponse): void {
    const apiError = error.error as ApiError;
    for (const fieldError of apiError?.fieldErrors ?? []) {
      const control = this.form.controls[fieldError.field as keyof typeof this.form.controls];
      if (control) control.setErrors({ ...(control.errors ?? {}), server: fieldError.message });
    }
  }

  private clearServerErrors(): void {
    for (const control of Object.values(this.form.controls)) {
      if (control.errors?.['server']) {
        const { server: _server, ...remaining } = control.errors;
        control.setErrors(Object.keys(remaining).length ? remaining : null);
      }
    }
  }

  private createIdempotencyKey(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    const bytes = new Uint8Array(16);
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  private focusFirstInvalidControl(): void {
    queueMicrotask(() => {
      const first = this.elementRef.nativeElement.querySelector(
        'form [aria-invalid="true"], form .ng-invalid',
      ) as HTMLElement | null;
      first?.focus();
    });
  }
}
