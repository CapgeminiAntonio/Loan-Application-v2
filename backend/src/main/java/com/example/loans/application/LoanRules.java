package com.example.loans.application;

import java.math.BigDecimal;
import java.util.Set;

public final class LoanRules {
    private LoanRules() {}
    public static final BigDecimal MIN_AMOUNT = new BigDecimal("1000.00");
    public static final BigDecimal MAX_AMOUNT = new BigDecimal("50000.00");
    public static final BigDecimal MAX_INCOME = new BigDecimal("1000000.00");
    public static final Set<Integer> ALLOWED_TERMS = Set.of(12, 24, 36, 48, 60);
}
