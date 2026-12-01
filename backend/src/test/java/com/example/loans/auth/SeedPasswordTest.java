package com.example.loans.auth;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import static org.junit.jupiter.api.Assertions.assertTrue;

class SeedPasswordTest {
    private static final String HASH =
            "$2a$10$s8h7RhdVu9vACi4Ge5O6u.v859fHCmhha/F2x7gYDDQ32HjaBKawq";

    @Test
    void seedPasswordMatches() {
        assertTrue(new BCryptPasswordEncoder().matches("Password123!", HASH));
    }
}
