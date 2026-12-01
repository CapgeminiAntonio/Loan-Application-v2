# Backend Build Summary

## Scope completed

The Spring Boot backend now implements T-04 (session authentication and submission), T-05 (customer and officer read APIs), and T-06 (officer decisions) using Java 21, Spring MVC, Spring Security, Spring JDBC, and `NamedParameterJdbcTemplate`.

## Security and sessions

- Added JSON login, `GET /api/auth/me`, and session invalidating logout.
- Added `CurrentUser` as a Spring Security principal with `id`, `username`, `fullName`, and `role`.
- Added BCrypt-backed `UserDetailsService` access to seeded users.
- Login authenticates through `AuthenticationManager`, changes the session ID, saves the `SecurityContext` explicitly, and returns the current user.
- Enabled SPA CSRF handling with `XSRF-TOKEN`, plain raw-token handling, and `CsrfCookieFilter`.
- Added JSON 401 and 403 handlers instead of Spring Security redirects or HTML responses.
- Protected customer and officer routes by role.

## Domain and validation

- Added central loan rules and allowed term, purpose, employment, status, role, and decision models.
- Added Bean Validation DTOs for loan submissions and decisions.
- Preserved `BigDecimal` for money and rejected values with more than two decimal places rather than rounding.
- Enforced submission ranges, allowed terms, required fields, enum values, and the positive-income limit.
- Rejection decisions require a trimmed, nonblank note of at most 1,000 characters.

## Customer APIs

- `POST /api/customer/applications` validates and submits applications.
- Customer identity comes only from the authenticated principal.
- The endpoint computes a canonical SHA-256 payload hash and uses PostgreSQL `INSERT ... ON CONFLICT DO NOTHING`.
- Returned results cover `201` creation, `200` replay, key reuse conflict, validation errors, and database availability errors.
- `GET /api/customer/applications` returns the current customer's newest-first summaries.
- `GET /api/customer/applications/{id}` performs ownership-scoped SQL lookup and returns the same 404 for missing or foreign applications.

## Officer APIs

- `GET /api/officer/applications/pending` returns the oldest-first pending queue.
- `GET /api/officer/applications/{id}` returns the complete officer detail, including applicant and deciding officer when present.
- `POST /api/officer/applications/{id}/decision` validates the decision and calls the existing conditional update operation.
- Updated status, note, officer, and timestamp are written together, with not-found and already-decided outcomes handled separately.

## Persistence and error handling

- Added submission insert/replay repository operations alongside the existing read and atomic decision methods.
- Added centralized `ApiError` and `ApiError.FieldError` response models.
- Mapped validation, malformed JSON, authentication, authorization, not-found, conflict, database unavailable, and internal errors.
- Added INFO-level submission and decision logs containing identifiers but no personal data.
- Added Spring MVC documentation in `docs/api.md`.

## Test and build status

- Maven test dependencies now cover Spring Test, Spring Security Test, JUnit Jupiter, Mockito, and Testcontainers.
- `mvn verify` passes.
- Automated unit checks cover the demo BCrypt password and blank rejection reason field errors.
- PostgreSQL 18 is running and port 5432 accepts TCP connections.
- A direct login using the existing local application credentials failed password authentication for `postgres`, so the live database could not be queried without changing or discovering valid credentials.
- Port 8080 was not listening, and the Java launch tool reported a Maven build failure with no active debug session, so a live HTTP smoke test could not complete.

No existing database URLs, credentials, migrations, or database setup were changed.
