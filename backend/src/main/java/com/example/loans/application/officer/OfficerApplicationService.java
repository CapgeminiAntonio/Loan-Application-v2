package com.example.loans.application.officer;

import com.example.loans.application.LoanApplicationRepository;
import com.example.loans.application.model.*;
import com.example.loans.common.error.ApiException;
import com.example.loans.common.error.ApiError;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.util.List;

@Service
public class OfficerApplicationService {
    private static final Logger log = LoggerFactory.getLogger(OfficerApplicationService.class);
    private final LoanApplicationRepository repository;
    private final Clock clock;

    public OfficerApplicationService(LoanApplicationRepository repository, Clock clock) {
        this.repository = repository;
        this.clock = clock;
    }

    public List<OfficerDtos.QueueItem> pending() {
        return repository.findPendingQueue().stream().map(row ->
                new OfficerDtos.QueueItem(row.id(), row.reference(), row.applicantName(),
                        row.amount(), row.termMonths(), Purpose.valueOf(row.purpose()), row.submittedAt()))
                .toList();
    }

    public OfficerDtos.Detail detail(long id) {
        OfficerDetailRow row = repository.findDetailForOfficer(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Application not found."));
        return toDetail(row);
    }

    @Transactional
    public OfficerDtos.Detail decide(long officerId, long id, DecisionRequest request) {
        if (request.decision() == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_FAILED", "Decision is required.",
                    List.of(new ApiError.FieldError("decision", "Decision is required.")));
        }
        String note = request.note() == null ? null : request.note().trim();
        if (request.decision() == Decision.REJECTED &&
                (note == null || note.isBlank())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_FAILED",
                    "A reason is required when rejecting.",
                    List.of(new ApiError.FieldError("note", "A reason is required when rejecting.")));
        }
        if (note != null && note.isBlank()) note = null;
        if (note != null && note.length() > 1000) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_FAILED",
                    "Note must not exceed 1,000 characters.",
                    List.of(new ApiError.FieldError("note", "Note must not exceed 1,000 characters.")));
        }

        DecisionOutcome outcome = repository.decide(id, request.decision(), note, officerId, clock.instant());
        if (outcome == DecisionOutcome.NOT_FOUND) {
            throw new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Application not found.");
        }
        if (outcome == DecisionOutcome.ALREADY_DECIDED) {
            throw new ApiException(HttpStatus.CONFLICT, "ALREADY_DECIDED",
                    "This application has already been decided.");
        }
        OfficerDetailRow row = repository.findDetailForOfficer(id)
                .orElseThrow(() -> new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR", "Application could not be loaded."));
        log.info("loan application decided id={} status={} officerId={}", id, request.decision().name(), officerId);
        return toDetail(row);
    }

    private OfficerDtos.Detail toDetail(OfficerDetailRow row) {
        OfficerDtos.DecidingOfficer decidedBy = row.decidedById() == null ? null :
                new OfficerDtos.DecidingOfficer(row.decidedById(), row.decidedByFullName(), row.decidedByUsername());
        return new OfficerDtos.Detail(row.id(), row.reference(), row.amount(), row.termMonths(),
                Purpose.valueOf(row.purpose()), EmploymentStatus.valueOf(row.employmentStatus()),
                row.monthlyIncome(), row.submittedAt(), ApplicationStatus.valueOf(row.status()),
                row.decisionNote(), row.decidedAt(),
                new OfficerDtos.Applicant(row.applicantId(), row.applicantFullName(), row.applicantUsername()),
                decidedBy);
    }
}
