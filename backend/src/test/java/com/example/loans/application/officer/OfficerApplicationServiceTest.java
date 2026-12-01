package com.example.loans.application.officer;

import com.example.loans.application.LoanApplicationRepository;
import com.example.loans.application.model.Decision;
import com.example.loans.common.error.ApiException;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class OfficerApplicationServiceTest {
    @Test
    void rejectionRequiresNoteFieldError() {
        LoanApplicationRepository repository = Mockito.mock(LoanApplicationRepository.class);
        OfficerApplicationService service = new OfficerApplicationService(repository,
                Clock.fixed(Instant.parse("2026-12-01T15:00:00Z"), ZoneOffset.UTC));

        ApiException exception = assertThrows(ApiException.class,
                () -> service.decide(4, 1, new DecisionRequest(Decision.REJECTED, "  ")));

        assertEquals("VALIDATION_FAILED", exception.getCode());
        assertEquals("note", exception.getFieldErrors().getFirst().field());
    }
}
