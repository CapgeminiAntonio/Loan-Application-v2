import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PendingQueueComponent } from './pending-queue.component';

describe('PendingQueueComponent', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PendingQueueComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads the pending queue without re-sorting it', () => {
    const fixture = TestBed.createComponent(PendingQueueComponent);
    fixture.detectChanges();
    http.expectOne('/api/officer/applications/pending').flush([
      { id: 4, reference: 'LA-000004', applicantName: 'Bob Borrower', amount: '12500.00', termMonths: 36, purpose: 'VEHICLE', submittedAt: '2026-11-20T14:00:00Z' },
      { id: 5, reference: 'LA-000005', applicantName: 'Bob Borrower', amount: '15000.00', termMonths: 24, purpose: 'EDUCATION', submittedAt: '2026-11-20T14:00:00Z' },
    ]);
    fixture.detectChanges();

    expect(fixture.componentInstance.applications().map(item => item.id)).toEqual([4, 5]);
    expect(fixture.nativeElement.textContent).toContain('Bob Borrower');
  });

  it('shows an empty queue', () => {
    const fixture = TestBed.createComponent(PendingQueueComponent);
    fixture.detectChanges();
    http.expectOne('/api/officer/applications/pending').flush([]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No applications waiting for review');
  });

  it('shows an error state and retries', () => {
    const fixture = TestBed.createComponent(PendingQueueComponent);
    fixture.detectChanges();
    http.expectOne('/api/officer/applications/pending').flush(
      { code: 'SERVICE_UNAVAILABLE', fieldErrors: [] },
      { status: 503, statusText: 'Unavailable' },
    );
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain("We couldn't load the pending queue");

    fixture.componentInstance.load();
    http.expectOne('/api/officer/applications/pending').flush([]);
    fixture.detectChanges();
    expect(fixture.componentInstance.error()).toBe(false);
  });
});
