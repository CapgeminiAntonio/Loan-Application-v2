# Data Scenarios

## Seed scenarios
- Alice: one SUBMITTED, one APPROVED, one REJECTED.
- Bob: two SUBMITTED applications with the same submitted timestamp (`2026-11-16T12:00:00Z`) to verify ID tie-breaking.
- Carol: no applications.
- Olivia: deciding officer for Alice's decided applications.
- Oscar: officer with no applications.

Password for every demo user: `Password123!`.

## Reset
Drop and recreate the `personal-loan-v2` database in pgAdmin, or run `./scripts/reset-db.sh` using local PostgreSQL command-line tools. Start the backend with the `dev` profile to apply migrations and load seed data.

## Empty queue
Apply `scripts/scenarios/empty-queue.sql` in pgAdmin. It decides only SUBMITTED rows and is rerunnable. Reset the database in pgAdmin or with `scripts/reset-db.sh` for seed state.

## Index verification
Run the following in pgAdmin after resetting and loading the seed data:

```sql
SET enable_seqscan = off;

EXPLAIN (ANALYZE, BUFFERS)
SELECT la.id, la.reference, u.full_name AS applicant_name, la.amount,
       la.term_months, la.purpose, la.submitted_at
FROM loan_applications la
JOIN users u ON u.id = la.customer_id
WHERE la.status = 'SUBMITTED'
ORDER BY la.submitted_at ASC, la.id ASC;

RESET enable_seqscan;
```

Record the `EXPLAIN` output as a manual verification result. A successful plan should contain an index scan or bitmap index scan for `ix_loan_app_pending_queue`, followed by an order-preserving scan or an explicit sort only if PostgreSQL cannot use the index ordering. PostgreSQL may ignore the partial index for a very small table when it estimates sequential scan to be cheaper; the seeded queue is small, so `SET enable_seqscan = off` provides a forced index-selection check.

The index is not used by name alone unless the query predicate exactly matches the partial-index condition `status = 'SUBMITTED'`.

## T-04 submission scenarios
1. Login as Alice and submit a valid application with a UUID `Idempotency-Key`.
2. Repeat the same request with the same key and payload. The first response should be `201`, and the replay should be `200` with `Idempotent-Replayed: true` and the same application ID.
3. Repeat with the same key but a changed amount. The response should be `409 IDEMPOTENCY_KEY_REUSED`, and the original application should remain unchanged.
4. Submit from the logged-in officer account and verify `403 FORBIDDEN`; submit without a session and verify `401 UNAUTHENTICATED`.

## T-05 read scenarios
1. Login as Alice and open Alice's application IDs; then try Bob's application ID and verify `404 NOT_FOUND`.
2. Login as Carol and verify the customer list is `200 []`.
3. Login as an officer and verify the pending queue excludes Alice's decided applications and Bob's equal-timestamp rows use ascending application ID.
4. Verify a customer cannot call `/api/officer/**` and an officer cannot call `/api/customer/**`; both should return `403 FORBIDDEN`.

## T-08 repository verification
Use pgAdmin to verify the SQL behavior directly:

```sql
-- Alice's history, newest first
SELECT id, reference, submitted_at, status
FROM loan_applications
WHERE customer_id = 1
ORDER BY submitted_at DESC, id DESC;

-- Ownership must prevent Alice from reading Bob's application
SELECT id, reference
FROM loan_applications
WHERE id = 4 AND customer_id = 1;
-- Expected result: no rows

-- Pending queue, oldest first
SELECT la.id, la.reference, u.full_name AS applicant_name,
       la.submitted_at
FROM loan_applications la
JOIN users u ON u.id = la.customer_id
WHERE la.status = 'SUBMITTED'
ORDER BY la.submitted_at ASC, la.id ASC;
-- Bob's rows 4 and 5 should remain tied by submitted_at and appear by ascending ID.
```

Paste the contents of `scripts/scenarios/empty-queue.sql` into pgAdmin's Query Tool. Rerunning it should affect no additional rows. Verify the queue query returns no rows and all newly decided rows identify Olivia as `decided_by`.
