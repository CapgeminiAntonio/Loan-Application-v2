import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  CustomerApplicationDetail,
  CustomerApplicationSummary,
  LoanApplicationRequest,
} from './application-request';

@Injectable({ providedIn: 'root' })
export class LoanApplicationService {
  private readonly http = inject(HttpClient);

  submit(payload: LoanApplicationRequest, idempotencyKey: string): Observable<CustomerApplicationDetail> {
    const headers = new HttpHeaders({ 'Idempotency-Key': idempotencyKey });
    return this.http.post<CustomerApplicationDetail>(
      '/api/customer/applications',
      payload,
      { headers },
    );
  }

  list(): Observable<CustomerApplicationSummary[]> {
    return this.http.get<CustomerApplicationSummary[]>('/api/customer/applications');
  }

  get(id: number): Observable<CustomerApplicationDetail> {
    return this.http.get<CustomerApplicationDetail>(`/api/customer/applications/${id}`);
  }
}
