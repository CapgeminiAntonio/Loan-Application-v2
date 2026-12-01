package com.example.loans.application.officer;

import com.example.loans.auth.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/officer/applications")
public class OfficerApplicationController {
    private final OfficerApplicationService service;

    public OfficerApplicationController(OfficerApplicationService service) {
        this.service = service;
    }

    @GetMapping("/pending")
    public List<OfficerDtos.QueueItem> pending() {
        return service.pending();
    }

    @GetMapping("/{id}")
    public OfficerDtos.Detail detail(@PathVariable long id) {
        return service.detail(id);
    }

    @PostMapping("/{id}/decision")
    public OfficerDtos.Detail decide(@AuthenticationPrincipal CurrentUser officer,
                                     @PathVariable long id,
                                     @Valid @RequestBody DecisionRequest request) {
        return service.decide(officer.id(), id, request);
    }
}
