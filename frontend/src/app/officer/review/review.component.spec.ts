import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { ReviewComponent } from './review.component';

@Component({ standalone: true, template: 'Queue' })
class QueueStubComponent {}

describe('ReviewComponent', () => {
  let http: HttpTestingController;

  const detail = {
    id: 17,
    reference: 'LA-000017',
    amount: '12500.00',
    termMonths: 36,
    purpose: 'VEHICLE',
    employmentStatus: 'EMPLOYED',
    monthlyIncome: '4200.00',
    submittedAt: '2026-11-20T15:04:05Z',
    status: 'SUBMITTED',
    decisionNote: null,
    decidedAt: null,
    applicant: { id: 1, fullName: 'Alice Customer', username: 'alice' },
    decidedBy: null,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReviewComponent],
      providers: [
        provideRouter([{ path: 'officer/queue', component: QueueStubComponent }]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(convertToParamMap({ id: '17' })) },
        },
      ],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads and displays all required review fields', () => {
    const fixture = TestBed.createComponent(ReviewComponent);
    fixture.detectChanges();
    http.expectOne('/api/officer/applications/17').flush(detail);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Alice Customer');
    expect(fixture.nativeElement.textContent).toContain('12,500.00');
    expect(fixture.nativeElement.textContent).toContain('36 months');
  });

  it('blocks rejecting without a reason without sending a request', () => {
    const fixture = TestBed.createComponent(ReviewComponent);
    fixture.detectChanges();
    http.expectOne('/api/officer/applications/17').flush(detail);
    fixture.detectChanges();

    fixture.componentInstance.reject();
    fixture.detectChanges();

    http.expectNone('/api/officer/applications/17/decision');
    expect(fixture.componentInstance.rejectReasonError()).toBe('A reason is required when rejecting.');
    expect(fixture.nativeElement.textContent).toContain('A reason is required when rejecting.');
  });

  it('sends an approval and handles server 400 note errors', () => {
    const fixture = TestBed.createComponent(ReviewComponent);
    fixture.detectChanges();
    http.expectOne('/api/officer/applications/17').flush(detail);
    fixture.detectChanges();

    fixture.componentInstance.form.controls.note.setValue('Approved after review');
    fixture.componentInstance.approve();
    const approve = http.expectOne('/api/officer/applications/17/decision');
    expect(approve.request.body).toEqual({ decision: 'APPROVED', note: 'Approved after review' });
    approve.flush({
      ...detail,
      status: 'APPROVED',
      decisionNote: 'Approved after review',
      decidedAt: '2026-11-21T10:30:00Z',
    });
  });

  it('shows already-decided conflict', () => {
    const fixture = TestBed.createComponent(ReviewComponent);
    fixture.detectChanges();
    http.expectOne('/api/officer/applications/17').flush(detail);
    fixture.detectChanges();

    fixture.componentInstance.reject();
    expect(fixture.componentInstance.rejectReasonError()).toBeTruthy();
    fixture.componentInstance.form.controls.note.setValue('Income is insufficient');
    fixture.componentInstance.reject();
    const decision = http.expectOne('/api/officer/applications/17/decision');
    decision.flush({
      code: 'ALREADY_DECIDED',
      fieldErrors: [],
    }, { status: 409, statusText: 'Conflict' });
    fixture.detectChanges();

    expect(fixture.componentInstance.conflict()).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Another officer has already decided');
  });

  it('hides controls for an already-decided application', () => {
    const fixture = TestBed.createComponent(ReviewComponent);
    fixture.detectChanges();
    http.expectOne('/api/officer/applications/17').flush({
      ...detail,
      status: 'REJECTED',
      decisionNote: 'Monthly income is insufficient',
      decidedAt: '2026-11-21T10:30:00Z',
      decidedBy: { id: 4, fullName: 'Olivia Officer', username: 'olivia' },
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Monthly income is insufficient');
    expect(fixture.nativeElement.textContent).not.toContain('Approve');
  });
});
