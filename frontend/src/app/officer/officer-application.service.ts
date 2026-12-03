import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  DecisionRequest,
  OfficerApplicationDetail,
  OfficerQueueItem,
} from './officer-application';

@Injectable({ providedIn: 'root' })
export class OfficerApplicationService {
  private readonly http = inject(HttpClient);

  pending(): Observable<OfficerQueueItem[]> {
    return this.http.get<OfficerQueueItem[]>('/api/officer/applications/pending');
  }

  get(id: number): Observable<OfficerApplicationDetail> {
    return this.http.get<OfficerApplicationDetail>(`/api/officer/applications/${id}`);
  }

  decide(id: number, decision: DecisionRequest): Observable<OfficerApplicationDetail> {
    return this.http.post<OfficerApplicationDetail>(
      `/api/officer/applications/${id}/decision`,
      decision,
    );
  }
}
