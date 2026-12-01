package com.example.loans.application.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import java.lang.annotation.*;

@Documented
@Constraint(validatedBy = AllowedTermValidator.class)
@Target({ElementType.FIELD, ElementType.PARAMETER})
@Retention(RetentionPolicy.RUNTIME)
public @interface AllowedTerm {
    String message() default "Term must be one of 12, 24, 36, 48, or 60.";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}
