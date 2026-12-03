import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { ApplicationDetailComponent } from './application-detail.component';

describe('ApplicationDetailComponent', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApplicationDetailComponent],
      providers: [
        provideRouter([]),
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

  it('loads and displays application details and a decision', () => {
    const fixture = TestBed.createComponent(ApplicationDetailComponent);
    fixture.detectChanges();
    http.expectOne('/api/customer/applications/17').flush({
      id: 17,
      reference: 'LA-000017',
      amount: '12500.00',
      termMonths: 36,
      submittedAt: '2026-11-20T15:04:05Z',
      status: 'REJECTED',
      purpose: 'VEHICLE',
      employmentStatus: 'EMPLOYED',
      monthlyIncome: '4200.00',
      decisionNote: 'Monthly income does not support the requested amount.',
      decidedAt: '2026-11-21T10:30:00Z',
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('LA-000017');
    expect(fixture.nativeElement.textContent).toContain('Monthly income does not support');
  });

  it('shows not found for missing or foreign application IDs', () => {
    const fixture = TestBed.createComponent(ApplicationDetailComponent);
    fixture.detectChanges();
    http.expectOne('/api/customer/applications/17').flush(
      { code: 'NOT_FOUND', fieldErrors: [] },
      { status: 404, statusText: 'Not Found' },
    );
    fixture.detectChanges();

    expect(fixture.componentInstance.notFound()).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('Application not found');
  });

  it('shows an unavailable state and supports Retry', () => {
    const fixture = TestBed.createComponent(ApplicationDetailComponent);
    fixture.detectChanges();
    http.expectOne('/api/customer/applications/17').flush(
      { code: 'SERVICE_UNAVAILABLE', fieldErrors: [] },
      { status: 503, statusText: 'Unavailable' },
    );
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain("We couldn't load");

    fixture.componentInstance.load();
    http.expectOne('/api/customer/applications/17').flush({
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
    expect(fixture.nativeElement.textContent).toContain('Awaiting review');
  });
});
