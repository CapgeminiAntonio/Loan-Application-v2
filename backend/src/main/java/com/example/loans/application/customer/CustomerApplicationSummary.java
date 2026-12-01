package com.example.loans.application.customer;

import com.example.loans.application.model.ApplicationStatus;
import com.fasterxml.jackson.annotation.JsonFormat;
import java.math.BigDecimal;
import java.time.Instant;

public record CustomerApplicationSummary(
        long id, String reference,
        @JsonFormat(shape = JsonFormat.Shape.STRING) BigDecimal amount,
        int termMonths, Instant submittedAt, ApplicationStatus status) {}
