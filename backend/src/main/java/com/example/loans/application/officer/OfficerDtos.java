package com.example.loans.application.officer;

import com.example.loans.application.model.ApplicationStatus;
import com.example.loans.application.model.EmploymentStatus;
import com.example.loans.application.model.Purpose;
import com.fasterxml.jackson.annotation.JsonFormat;

import java.math.BigDecimal;
import java.time.Instant;

public class OfficerDtos {
    public record QueueItem(long id, String reference, String applicantName,
                            @JsonFormat(shape = JsonFormat.Shape.STRING) BigDecimal amount,
                            int termMonths, Purpose purpose, Instant submittedAt) {}

    public record Applicant(long id, String fullName, String username) {}

    public record DecidingOfficer(long id, String fullName, String username) {}

    public record Detail(long id, String reference,
                         @JsonFormat(shape = JsonFormat.Shape.STRING) BigDecimal amount,
                         int termMonths, Purpose purpose, EmploymentStatus employmentStatus,
                         @JsonFormat(shape = JsonFormat.Shape.STRING) BigDecimal monthlyIncome,
                         Instant submittedAt, ApplicationStatus status, String decisionNote,
                         Instant decidedAt, Applicant applicant, DecidingOfficer decidedBy) {}
}
