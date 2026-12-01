# API

Base path: `/api`. All bodies are JSON. Authentication is a server-side `JSESSIONID` session. CSRF uses `XSRF-TOKEN` and `X-XSRF-TOKEN`.

## Authentication

### POST `/api/auth/login`

Public, CSRF-exempt.

```json
{"username":"alice","password":"Password123!"}
```

Returns `200`:

```json
{"id":1,"username":"alice","fullName":"Alice Customer","role":"CUSTOMER"}
```

Bad credentials return `401 UNAUTHENTICATED`.

### GET `/api/auth/me`

Returns `200` with the authenticated user or `401 UNAUTHENTICATED`.

### POST `/api/auth/logout`

Authenticated. Returns `204` and invalidates/clears the session and CSRF cookie.

## Customer applications

### POST `/api/customer/applications`

Requires `CUSTOMER` and header `Idempotency-Key: <UUID v4>`.

```json
{"amount":"12500.00","termMonths":36,"purpose":"VEHICLE","employmentStatus":"EMPLOYED","monthlyIncome":"4200.00"}
```

- `201`: new application, plus `Location` and the customer detail DTO.
- `200`: replay, plus `Idempotent-Replayed: true`.
- `400 VALIDATION_FAILED`: invalid fields and `fieldErrors`.
- `400 MALFORMED_REQUEST`: missing/invalid idempotency key or malformed JSON.
- `409 IDEMPOTENCY_KEY_REUSED`: same key, different payload.
- `401 UNAUTHENTICATED`, `403 FORBIDDEN`, `503 SERVICE_UNAVAILABLE`.

### GET `/api/customer/applications`

Returns newest-first summaries. An empty result is `200 []`.

### GET `/api/customer/applications/{id}`

Returns the owner detail or `404 NOT_FOUND` for missing and foreign applications.

## Officer applications

### GET `/api/officer/applications/pending`

Returns oldest-first queue items. An empty result is `200 []`.

### GET `/api/officer/applications/{id}`

Returns pending or decided application details.

### POST `/api/officer/applications/{id}/decision`

```json
{"decision":"REJECTED","note":"Monthly income does not support the requested amount."}
```

`APPROVED` accepts an optional note. `REJECTED` requires a nonblank note. Success is `200` with the officer detail.

- `400 VALIDATION_FAILED`: blank rejection reason or invalid field.
- `404 NOT_FOUND`: unknown application.
- `409 ALREADY_DECIDED`: the conditional update did not change a row.
- `401 UNAUTHENTICATED`, `403 FORBIDDEN`, `503 SERVICE_UNAVAILABLE`.

## Error envelope

Every non-2xx response includes:

```json
{"timestamp":"2026-11-20T15:04:05Z","status":400,"code":"VALIDATION_FAILED","message":"One or more fields are invalid.","path":"/api/customer/applications","fieldErrors":[{"field":"amount","message":"..."}]}
```
