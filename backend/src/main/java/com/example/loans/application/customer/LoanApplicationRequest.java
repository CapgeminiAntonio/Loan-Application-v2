package com.example.loans.application.customer;

import com.example.loans.application.model.EmploymentStatus;
import com.example.loans.application.model.Purpose;
import com.example.loans.application.validation.AllowedTerm;
import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;

public record LoanApplicationRequest(
        @NotNull @DecimalMin("1000.00") @DecimalMax("50000.00") @Digits(integer = 10, fraction = 2)
        @JsonFormat(shape = JsonFormat.Shape.STRING) BigDecimal amount,
        @NotNull @AllowedTerm Integer termMonths,
        @NotNull Purpose purpose,
        @NotNull EmploymentStatus employmentStatus,
        @NotNull @DecimalMin(value = "0.01", inclusive = true) @DecimalMax("1000000.00") @Digits(integer = 10, fraction = 2)
        @JsonFormat(shape = JsonFormat.Shape.STRING) BigDecimal monthlyIncome) {}
