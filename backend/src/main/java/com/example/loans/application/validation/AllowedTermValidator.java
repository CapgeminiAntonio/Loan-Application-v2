package com.example.loans.application.validation;

import com.example.loans.application.LoanRules;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class AllowedTermValidator implements ConstraintValidator<AllowedTerm, Integer> {
    @Override
    public boolean isValid(Integer value, ConstraintValidatorContext context) {
        return value != null && LoanRules.ALLOWED_TERMS.contains(value);
    }
}
