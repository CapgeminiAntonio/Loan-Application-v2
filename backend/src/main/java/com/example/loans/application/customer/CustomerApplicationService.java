package com.example.loans.application.customer;

import com.example.loans.application.LoanApplicationRepository;
import com.example.loans.application.LoanRules;
import com.example.loans.application.model.ApplicationRow;
import com.example.loans.application.model.ApplicationStatus;
import com.example.loans.common.error.ApiException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Clock;
import java.time.Instant;
import java.util.HexFormat;
import java.util.List;
import java.util.UUID;

@Service
public class CustomerApplicationService {
    private static final Logger log = LoggerFactory.getLogger(CustomerApplicationService.class);
    private final LoanApplicationRepository repository;
    private final Clock clock;

    public CustomerApplicationService(LoanApplicationRepository repository, Clock clock) {
        this.repository = repository;
        this.clock = clock;
    }

    @Transactional
    public SubmissionResult submit(long customerId, String key, LoanApplicationRequest request) {
        UUID requestKey;
        try {
            if (key == null) throw new ApiException(HttpStatus.BAD_REQUEST, "MALFORMED_REQUEST", "Idempotency-Key is required.");
            requestKey = UUID.fromString(key);
            if (requestKey.version() != 4) throw new IllegalArgumentException();
        } catch (IllegalArgumentException ex) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "MALFORMED_REQUEST", "Idempotency-Key must be a UUID v4.");
        }
        validateMoney(request.amount(), request.monthlyIncome());
        BigDecimal amount = request.amount().setScale(2);
        BigDecimal income = request.monthlyIncome().setScale(2);
        String hash = canonicalHash(amount, request.termMonths(), request.purpose().name(),
                request.employmentStatus().name(), income);
        Instant submittedAt = clock.instant();

        var inserted = repository.insertIfAbsent(customerId, requestKey, hash, amount,
                request.termMonths(), request.purpose().name(), request.employmentStatus().name(),
                income, submittedAt);
        if (inserted.isPresent()) {
            ApplicationRow row = repository.findByIdAndCustomer(inserted.get(), customerId)
                    .orElseThrow(() -> new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR", "Application could not be loaded."));
            log.info("loan application submitted id={} reference={}", row.id(), row.reference());
            return new SubmissionResult(toDetail(row), true, false);
        }

        String existingHash = repository.findRequestHash(customerId, requestKey)
                .orElseThrow(() -> new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR", "Application could not be loaded."));
        if (!existingHash.equals(hash)) {
            throw new ApiException(HttpStatus.CONFLICT, "IDEMPOTENCY_KEY_REUSED",
                    "The Idempotency-Key has already been used with a different payload.");
        }
        ApplicationRow row = repository.findByCustomerAndRequestKey(customerId, requestKey)
                .orElseThrow(() -> new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "INTERNAL_ERROR", "Application could not be loaded."));
        return new SubmissionResult(toDetail(row), false, true);
    }

    private void validateMoney(BigDecimal amount, BigDecimal income) {
        List<com.example.loans.common.error.ApiError.FieldError> fieldErrors = new java.util.ArrayList<>();

        if (amount == null) {
            fieldErrors.add(new com.example.loans.common.error.ApiError.FieldError(
                    "amount", "Amount is required."));
        } else if (amount.scale() > 2) {
            fieldErrors.add(new com.example.loans.common.error.ApiError.FieldError(
                    "amount", "Amount must have at most 2 decimal places."));
        } else if (amount.compareTo(LoanRules.MIN_AMOUNT) < 0 ||
                amount.compareTo(LoanRules.MAX_AMOUNT) > 0) {
            fieldErrors.add(new com.example.loans.common.error.ApiError.FieldError(
                    "amount", "Amount must be between 1,000.00 and 50,000.00."));
        }

        if (income == null) {
            fieldErrors.add(new com.example.loans.common.error.ApiError.FieldError(
                    "monthlyIncome", "Monthly income is required."));
        } else if (income.scale() > 2) {
            fieldErrors.add(new com.example.loans.common.error.ApiError.FieldError(
                    "monthlyIncome", "Monthly income must have at most 2 decimal places."));
        } else if (income.signum() <= 0 || income.compareTo(LoanRules.MAX_INCOME) > 0) {
            fieldErrors.add(new com.example.loans.common.error.ApiError.FieldError(
                    "monthlyIncome", "Monthly income must be greater than 0 and at most 1,000,000.00."));
        }

        if (!fieldErrors.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDATION_FAILED",
                    "One or more fields are invalid.", List.copyOf(fieldErrors));
        }
    }

    private String canonicalHash(BigDecimal amount, int term, String purpose,
                                 String employment, BigDecimal income) {
        String payload = amount.toPlainString() + "|" + term + "|" + purpose + "|" +
                employment + "|" + income.toPlainString();
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(payload.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException(ex);
        }
    }

    public List<CustomerApplicationSummary> list(long customerId) {
        return repository.findByCustomer(customerId).stream().map(row ->
                new CustomerApplicationSummary(row.id(), row.reference(), row.amount(),
                        row.termMonths(), row.submittedAt(), ApplicationStatus.valueOf(row.status()))).toList();
    }

    public CustomerApplicationDto detail(long customerId, long id) {
        ApplicationRow row = repository.findByIdAndCustomer(id, customerId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND",
                        "Application not found."));
        return toDetail(row);
    }

    private CustomerApplicationDto toDetail(ApplicationRow row) {
        return new CustomerApplicationDto(row.id(), row.reference(), row.amount(), row.termMonths(),
                row.submittedAt(), ApplicationStatus.valueOf(row.status()),
                com.example.loans.application.model.Purpose.valueOf(row.purpose()),
                com.example.loans.application.model.EmploymentStatus.valueOf(row.employmentStatus()),
                row.monthlyIncome(), row.decisionNote(), row.decidedAt());
    }

    public record SubmissionResult(CustomerApplicationDto detail, boolean created, boolean replayed) {}
}
