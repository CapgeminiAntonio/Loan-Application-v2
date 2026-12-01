package com.example.loans.application.officer;

import com.example.loans.application.model.Decision;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record DecisionRequest(
        @NotNull Decision decision,
        @Size(max = 1000) String note) {}
