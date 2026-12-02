import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ApplicationListComponent } from './application-list.component';

describe('ApplicationListComponent', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApplicationListComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads and displays the signed-in customer application list', () => {
    const fixture = TestBed.createComponent(ApplicationListComponent);
    fixture.detectChanges();
    const request = http.expectOne('/api/customer/applications');
    request.flush([
      {
        id: 17,
        reference: 'LA-000017',
        amount: '12500.00',
        termMonths: 36,
        submittedAt: '2026-11-20T15:04:05Z',
        status: 'SUBMITTED',
      },
    ]);
    fixture.detectChanges();

    expect(fixture.componentInstance.applications().length).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('LA-000017');
  });

  it('shows an empty state for a 200 empty list', () => {
    const fixture = TestBed.createComponent(ApplicationListComponent);
    fixture.detectChanges();
    http.expectOne('/api/customer/applications').flush([]);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain("You haven't applied yet");
  });

  it('shows an error state and retries', () => {
    const fixture = TestBed.createComponent(ApplicationListComponent);
    fixture.detectChanges();
    http.expectOne('/api/customer/applications').flush(
      { code: 'SERVICE_UNAVAILABLE', fieldErrors: [] },
      { status: 503, statusText: 'Unavailable' },
    );
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain("We couldn't load your applications");

    fixture.componentInstance.load();
    http.expectOne('/api/customer/applications').flush([]);
    fixture.detectChanges();
    expect(fixture.componentInstance.error()).toBe(false);
  });
});
