import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ApplicationFormComponent } from './application-form.component';

describe('ApplicationFormComponent', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApplicationFormComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  function fillValidForm(component: ApplicationFormComponent): void {
    component.form.setValue({
      amount: '12500.00',
      termMonths: 36,
      purpose: 'VEHICLE',
      employmentStatus: 'EMPLOYED',
      monthlyIncome: '4200.00',
    });
  }

  it('rejects invalid inputs without making a request', () => {
    const fixture = TestBed.createComponent(ApplicationFormComponent);
    const component = fixture.componentInstance;
    component.form.patchValue({ amount: '999.999', monthlyIncome: '0' });

    component.submit();

    expect(component.form.invalid).toBe(true);
    http.expectNone('/api/customer/applications');
  });

  it('reuses the idempotency key after a retryable failure', () => {
    const fixture = TestBed.createComponent(ApplicationFormComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Back to applications');
    fillValidForm(component);

    component.submit();
    const first = http.expectOne('/api/customer/applications');
    const firstKey = first.request.headers.get('Idempotency-Key');
    expect(firstKey).toBeTruthy();
    first.flush({}, { status: 503, statusText: 'Unavailable' });
    expect(component.retryableError()).toBe(true);

    component.retry();
    const second = http.expectOne('/api/customer/applications');
    expect(second.request.headers.get('Idempotency-Key')).toBe(firstKey);
    second.flush({
      id: 17,
      reference: 'LA-000017',
      amount: '12500.00',
      termMonths: 36,
      submittedAt: '2026-11-20T15:04:05Z',
      status: 'SUBMITTED',
      purpose: 'VEHICLE',
      employmentStatus: 'EMPLOYED',
      monthlyIncome: '4200.00',
      decisionNote: null,
      decidedAt: null,
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Application submitted');
    expect(fixture.nativeElement.textContent).toContain('Back to applications');
    expect(fixture.nativeElement.textContent).toContain('View application');
    expect(fixture.nativeElement.textContent).toContain('Submit another application');
  });

  it('discards the key when the payload is edited after failure', () => {
    const fixture = TestBed.createComponent(ApplicationFormComponent);
    const component = fixture.componentInstance;
    fillValidForm(component);

    component.submit();
    const first = http.expectOne('/api/customer/applications');
    const firstKey = first.request.headers.get('Idempotency-Key');
    first.flush({}, { status: 503, statusText: 'Unavailable' });

    component.form.controls.amount.setValue('13000.00');
    component.submit();
    const second = http.expectOne('/api/customer/applications');
    expect(second.request.headers.get('Idempotency-Key')).not.toBe(firstKey);
    second.flush({
      id: 18,
      reference: 'LA-000018',
      amount: '13000.00',
      termMonths: 36,
      submittedAt: '2026-11-20T15:04:05Z',
      status: 'SUBMITTED',
      purpose: 'VEHICLE',
      employmentStatus: 'EMPLOYED',
      monthlyIncome: '4200.00',
      decisionNote: null,
      decidedAt: null,
    });
  });

  it('maps server field errors onto form controls', () => {
    const fixture = TestBed.createComponent(ApplicationFormComponent);
    const component = fixture.componentInstance;
    fillValidForm(component);

    component.submit();
    const request = http.expectOne('/api/customer/applications');
    request.flush({
      timestamp: '2026-11-20T15:04:05Z',
      status: 400,
      code: 'VALIDATION_FAILED',
      message: 'One or more fields are invalid.',
      path: '/api/customer/applications',
      fieldErrors: [{ field: 'amount', message: 'Amount is invalid.' }],
    }, { status: 400, statusText: 'Bad Request' });

    expect(component.form.controls.amount.errors?.['server']).toBe('Amount is invalid.');
  });

  it('generates a new key after an idempotency conflict', () => {
    const fixture = TestBed.createComponent(ApplicationFormComponent);
    const component = fixture.componentInstance;
    fillValidForm(component);

    component.submit();
    const conflict = http.expectOne('/api/customer/applications');
    const oldKey = conflict.request.headers.get('Idempotency-Key');
    conflict.flush({
      timestamp: '2026-11-20T15:04:05Z',
      status: 409,
      code: 'IDEMPOTENCY_KEY_REUSED',
      message: 'The idempotency key was reused.',
      path: '/api/customer/applications',
      fieldErrors: [],
    }, { status: 409, statusText: 'Conflict' });

    expect(component.conflictError()).toBe(true);
    component.submit();
    const retry = http.expectOne('/api/customer/applications');
    expect(retry.request.headers.get('Idempotency-Key')).not.toBe(oldKey);
    retry.flush({
      id: 19,
      reference: 'LA-000019',
      amount: '12500.00',
      termMonths: 36,
      submittedAt: '2026-11-20T15:04:05Z',
      status: 'SUBMITTED',
      purpose: 'VEHICLE',
      employmentStatus: 'EMPLOYED',
      monthlyIncome: '4200.00',
      decisionNote: null,
      decidedAt: null,
    });
  });
});
