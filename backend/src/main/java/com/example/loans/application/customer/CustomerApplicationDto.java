package com.example.loans.application.customer;

import com.example.loans.application.model.ApplicationStatus;
import com.example.loans.application.model.EmploymentStatus;
import com.example.loans.application.model.Purpose;
import com.fasterxml.jackson.annotation.JsonFormat;

import java.math.BigDecimal;
import java.time.Instant;

public record CustomerApplicationDto(
        long id,
        String reference,
        @JsonFormat(shape = JsonFormat.Shape.STRING) BigDecimal amount,
        int termMonths,
        Instant submittedAt,
        ApplicationStatus status,
        Purpose purpose,
        EmploymentStatus employmentStatus,
        @JsonFormat(shape = JsonFormat.Shape.STRING) BigDecimal monthlyIncome,
        String decisionNote,
        Instant decidedAt) {}
