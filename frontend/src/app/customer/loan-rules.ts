export const LOAN_RULES = {
  amount: { min: '1000.00', max: '50000.00' },
  monthlyIncome: { minExclusive: '0.00', max: '1000000.00' },
  terms: [12, 24, 36, 48, 60] as const,
  purposes: [
    'HOME_IMPROVEMENT',
    'DEBT_CONSOLIDATION',
    'VEHICLE',
    'EDUCATION',
    'MEDICAL',
    'OTHER',
  ] as const,
  employmentStatuses: [
    'EMPLOYED',
    'SELF_EMPLOYED',
    'UNEMPLOYED',
    'RETIRED',
    'STUDENT',
  ] as const,
} as const;
