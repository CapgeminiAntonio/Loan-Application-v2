# Frontend Agent Instructions
These instructions apply to work under `frontend/`. The repository-root `AGENTS.md` remains authoritative and applies in addition to this file; do not move or modify it as part of frontend work.

## Before implementation
- Read the root `AGENTS.md` shared sections (§1–§5) and the complete task section for the work being done.
- Follow the API, validation, error, routing, and security contracts defined in the root file.
- If a contract changes, update the root AGENTS.md, docs/api.md, and docs/field-dictionary.md as required there.
- Apply the relevant automatically loadable skills from .github/skills/. Do not require the user to invoke skills manually:
    - T-01: angular-reactive-forms, angular-http-client, angular-testing
    - T-02: angular-http-client, angular-routing, angular-testing
    - T-03: angular-http-client, angular-routing, angular-testing
    
## Scope and existing database foundation
The Angular implementation scope is T-01, T-02, and T-03:
- T-01: customer application form, validation, submission workflow, and idempotency handling.
- T-02: customer application list and detail views.
- T-03: officer queue, review screen, and decision workflow.
Reuse and verify the existing API contracts, authentication endpoints, DTOs, error responses, and role-based behavior. Do not reimplement backend functionality in the frontend.
If required backend functionality is missing or behaves differently than documented, report the blocker instead of introducing frontend-side workarounds that violate the contract.

For this task setup:

- T-04 (session login and submission API) is assumed complete.
- T-05 (customer and officer read APIs) is assumed complete.
- T-06 (decision API) is assumed complete.

Consume the existing backend APIs exactly as documented in the root AGENTS.md.

Do not implement backend functionality in Angular.

If an API contract required by the frontend does not exist or violates the documented specification, report the blocker rather than introducing frontend workarounds.

## Implementation rules
- Use standalone Angular components, typed reactive forms, provideRouter, and provideHttpClient.
- Keep customer and officer features separated per the repository structure.
- Use only relative API URLs (/api/...). Do not hardcode backend hosts.
- Configure XSRF exactly as defined in the root AGENTS.md.
- Store money values as strings. Do not use floating-point arithmetic.
- Keep frontend validation rules synchronized with the shared loan-rules.ts constants.
- Display all server-side validation errors even when equivalent client validation exists.
- Respect server ordering for customer lists and officer queues; do not re-sort client-side.
- Use guards for authentication and role enforcement.
- Maintain separate customer and officer layouts and navigation.
- Every user-facing view must handle loading, empty, error/unavailable, and success states.
- Ensure accessibility requirements are met, including labels, keyboard access, aria associations, and focus management.

### T-01 specifics
- Implement idempotency-key generation and reuse behavior exactly as defined in the root contract.
- Reuse the same key for retries of an unchanged payload.
- Generate a new key when the user edits the form after a failure.
- Preserve entered values on failures.
- Handle:
    - 400 validation errors
    - 409 IDEMPOTENCY_KEY_REUSED
    - 5xx/network failures with retry
    - 401 via the global interceptor
### T-02 specifics
- Display only the signed-in customer's applications.
- Show submitted details, status, decisions, and decision notes.
- Support empty-list, not-found, loading, and unavailable states.
- Refresh data whenever the route is revisited and support manual refresh.
### T-03 specifics
- Display the pending queue using server ordering.
- Allow officers to approve or reject applications.
- Require a nonblank note when rejecting.
- Handle 409 ALREADY_DECIDED with a refresh-friendly user experience.
- Reload the queue after successful decisions.

## Tests and documentation
- Complete every task checklist with automated tests or the documented manual checks required by the root `AGENTS.md`.
- Use Angular TestBed and HttpTestingController for unit and HTTP testing.
- Verify validation handling, API integration behavior, loading/error states, and role-based navigation.
- Keep README.md, docs/api.md, and docs/scenarios.md aligned with implementation changes.
- Run the frontend verification commands required by the root instructions before declaring a frontend task complete


## Definition of Done

Before declaring frontend work complete:

- All checklist items for the implemented task are satisfied.
- Angular unit tests pass.
- npm run build passes.
- The application compiles without TypeScript errors.
- Routes are registered and navigable.
- API integration follows the contracts defined in the root AGENTS.md.
- Loading, empty, error, and success states are implemented.
- Accessibility requirements are satisfied.
- Required documentation updates are included.