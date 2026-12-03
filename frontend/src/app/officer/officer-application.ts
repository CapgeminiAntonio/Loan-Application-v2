import { Purpose, EmploymentStatus } from '../customer/application-form/application-request';

export interface OfficerQueueItem {
  id: number;
  reference: string;
  applicantName: string;
  amount: string;
  termMonths: number;
  purpose: Purpose;
  submittedAt: string;
}

export interface Applicant {
  id: number;
  fullName: string;
  username: string;
}

export interface OfficerApplicationDetail {
  id: number;
  reference: string;
  amount: string;
  termMonths: number;
  submittedAt: string;
  status: 'SUBMITTED' | 'APPROVED' | 'REJECTED';
  purpose: Purpose;
  employmentStatus: EmploymentStatus;
  monthlyIncome: string;
  decisionNote: string | null;
  decidedAt: string | null;
  applicant: Applicant;
  decidedBy: Applicant | null;
}

export interface DecisionRequest {
  decision: 'APPROVED' | 'REJECTED';
  note: string | null;
}
