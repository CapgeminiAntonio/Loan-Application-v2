# API

Base path: `/api`. All bodies are JSON. Authentication uses a server-side `JSESSIONID` session. CSRF uses `XSRF-TOKEN` and `X-XSRF-TOKEN`.

## Common error envelope

Every non-2xx response includes:

```json
{
  "timestamp": "2026-11-20T15:04:05Z",
  "status": 400,
  "code": "VALIDATION_FAILED",
  "message": "One or more fields are invalid.",
  "path": "/api/customer/applications",
  "fieldErrors": [
    { "field": "amount", "message": "Amount must be between 1,000.00 and 50,000.00." }
  ]
}
```

`fieldErrors` is always present and is an empty array when there are no field errors.

## Authentication

### POST `/api/auth/login`

Public and CSRF-exempt.

```json
{"username":"alice","password":"Password123!"}
```

Response `200`:

```json
{"id":1,"username":"alice","fullName":"Alice Customer","role":"CUSTOMER"}
```

Bad credentials return `401 UNAUTHENTICATED` with the common error envelope.

### GET `/api/auth/me`

- Authenticated: `200` with the current user.
- No session: `401 UNAUTHENTICATED`.

### POST `/api/auth/logout`

- Authenticated: `204`, invalidating the session and clearing the session/CSRF cookies.
- No session: `401 UNAUTHENTICATED`.

## T-04: Customer submission

### POST `/api/customer/applications`

Requires `CUSTOMER`, CSRF, and `Idempotency-Key: <UUID v4>`.

Request:

```json
{
  "amount": "12500.00",
  "termMonths": 36,
  "purpose": "VEHICLE",
  "employmentStatus": "EMPLOYED",
  "monthlyIncome": "4200.00"
}
```

Response `201` for a new application:

```json
{
  "id": 17,
  "reference": "LA-000017",
  "amount": "12500.00",
  "termMonths": 36,
  "submittedAt": "2026-11-20T15:04:05Z",
  "status": "SUBMITTED",
  "purpose": "VEHICLE",
  "employmentStatus": "EMPLOYED",
  "monthlyIncome": "4200.00",
  "decisionNote": null,
  "decidedAt": null
}
```

New submissions include `Location: /api/customer/applications/{id}`.

Retrying with the same key and payload returns `200` with the original detail and `Idempotent-Replayed: true`.

- `400 MALFORMED_REQUEST`: missing or invalid `Idempotency-Key`, or malformed JSON.
- `400 VALIDATION_FAILED`: invalid amount, term, purpose, employment status, monthly income, or 3-decimal money.
- `401 UNAUTHENTICATED`: no valid session.
- `403 FORBIDDEN`: officer or missing/invalid CSRF.
- `409 IDEMPOTENCY_KEY_REUSED`: the key was already used with a different payload.
- `503 SERVICE_UNAVAILABLE`: database unavailable.
- `500 INTERNAL_ERROR`: unexpected server failure.

Validation example:

```json
{
  "timestamp": "2026-11-20T15:04:05Z",
  "status": 400,
  "code": "VALIDATION_FAILED",
  "message": "One or more fields are invalid.",
  "path": "/api/customer/applications",
  "fieldErrors": [
    { "field": "amount", "message": "Amount must have at most 2 decimal places." }
  ]
}
```

## T-05: Read APIs

### GET `/api/customer/applications`

Returns `200` customer summaries newest first:

```json
[
  {
    "id": 17,
    "reference": "LA-000017",
    "amount": "12500.00",
    "termMonths": 36,
    "submittedAt": "2026-11-20T15:04:05Z",
    "status": "SUBMITTED"
  }
]
```

No applications returns `200 []`.

### GET `/api/customer/applications/{id}`

Returns the full owner detail or `404 NOT_FOUND` for missing or another customer's application. Customers never receive another customer's data or deciding-officer identity.

### GET `/api/officer/applications/pending`

Requires `OFFICER`. Returns `200` oldest first:

```json
[
  {
    "id": 17,
    "reference": "LA-000017",
    "applicantName": "Alice Customer",
    "amount": "12500.00",
    "termMonths": 36,
    "purpose": "VEHICLE",
    "submittedAt": "2026-11-20T15:04:05Z"
  }
]
```

No pending applications returns `200 []`.

### GET `/api/officer/applications/{id}`

Requires `OFFICER`. Returns pending or decided application details:

```json
{
  "id": 17,
  "reference": "LA-000017",
  "amount": "12500.00",
  "termMonths": 36,
  "purpose": "VEHICLE",
  "employmentStatus": "EMPLOYED",
  "monthlyIncome": "4200.00",
  "submittedAt": "2026-11-20T15:04:05Z",
  "status": "REJECTED",
  "decisionNote": "Monthly income does not support the requested amount.",
  "decidedAt": "2026-11-21T10:30:00Z",
  "applicant": { "id": 1, "fullName": "Alice Customer", "username": "alice" },
  "decidedBy": { "id": 4, "fullName": "Olivia Officer", "username": "olivia" }
}
```

Unknown IDs return `404 NOT_FOUND`. Customer calls to officer endpoints and officer calls to customer endpoints return `403 FORBIDDEN`.

## T-06: Officer decision

### POST `/api/officer/applications/{id}/decision`

Requires `OFFICER` and CSRF.

Approve:

```json
{"decision":"APPROVED","note":"Application meets all requirements."}
```

Reject:

```json
{"decision":"REJECTED","note":"Monthly income does not support the requested amount."}
```

A rejected decision requires a nonblank note. Approval notes are optional; a blank approval note is stored as `null`.

Success `200` returns the officer application detail shape shown above.

- `400 VALIDATION_FAILED`: null/unknown decision, blank rejection reason, or note longer than 1,000 characters.
- `401 UNAUTHENTICATED`: no valid session.
- `403 FORBIDDEN`: customer or missing/invalid CSRF.
- `404 NOT_FOUND`: application ID does not exist.
- `409 ALREADY_DECIDED`: application is no longer `SUBMITTED`.
- `503 SERVICE_UNAVAILABLE`: database unavailable.
- `500 INTERNAL_ERROR`: unexpected server failure.

Blank rejection reason example:

```json
{
  "timestamp": "2026-11-20T15:04:05Z",
  "status": 400,
  "code": "VALIDATION_FAILED",
  "message": "A reason is required when rejecting.",
  "path": "/api/officer/applications/17/decision",
  "fieldErrors": [
    { "field": "note", "message": "A reason is required when rejecting." }
  ]
}
```

Already-decided conflict:

```json
{
  "timestamp": "2026-11-20T15:04:05Z",
  "status": 409,
  "code": "ALREADY_DECIDED",
  "message": "This application has already been decided.",
  "path": "/api/officer/applications/17/decision",
  "fieldErrors": []
}
```
