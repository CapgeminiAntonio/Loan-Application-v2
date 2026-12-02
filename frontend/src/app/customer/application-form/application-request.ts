import { LOAN_RULES } from '../loan-rules';

export type Purpose = (typeof LOAN_RULES.purposes)[number];
export type EmploymentStatus = (typeof LOAN_RULES.employmentStatuses)[number];

export interface LoanApplicationRequest {
  amount: string;
  termMonths: number;
  purpose: Purpose;
  employmentStatus: EmploymentStatus;
  monthlyIncome: string;
}

export interface CustomerApplicationDetail {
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
}

export interface CustomerApplicationSummary {
  id: number;
  reference: string;
  amount: string;
  termMonths: number;
  submittedAt: string;
  status: 'SUBMITTED' | 'APPROVED' | 'REJECTED';
}
