package com.example.loans.application.customer;

import com.example.loans.auth.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.net.URI;

@RestController
@RequestMapping("/api/customer/applications")
public class CustomerApplicationController {
    private final CustomerApplicationService service;

    public CustomerApplicationController(CustomerApplicationService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<CustomerApplicationDto> submit(
            @AuthenticationPrincipal CurrentUser user,
            @RequestHeader(value = "Idempotency-Key", required = false) String key,
            @Valid @RequestBody LoanApplicationRequest request) {
        CustomerApplicationService.SubmissionResult result = service.submit(user.id(), key, request);
        HttpHeaders headers = new HttpHeaders();
        headers.setLocation(URI.create("/api/customer/applications/" + result.detail().id()));
        if (result.replayed()) headers.set("Idempotent-Replayed", "true");
        return ResponseEntity.status(result.created() ? HttpStatus.CREATED : HttpStatus.OK)
                .headers(headers).body(result.detail());
    }

    @GetMapping
    public List<CustomerApplicationSummary> list(@AuthenticationPrincipal CurrentUser user) {
        return service.list(user.id());
    }

    @GetMapping("/{id}")
    public CustomerApplicationDto detail(@AuthenticationPrincipal CurrentUser user, @PathVariable long id) {
        return service.detail(user.id(), id);
    }
}
