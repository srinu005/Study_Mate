# Debugging Report

## Issue 1 — Front-end API errors were not centralized
**Symptom:** Different failed requests could produce inconsistent messages.

**Fix:** Added `src/api-utils.js` with reusable URL, header, and error parsing helpers. The API client now surfaces FastAPI's `detail` message.

**Regression coverage:** `frontend/tests/api-utils.test.mjs`.

## Issue 2 — Seed request did not validate HTTP status
**Symptom:** A failed seed request could be parsed as if it succeeded.

**Fix:** The `seed()` method now checks `response.ok` and throws a meaningful error.

**Regression coverage:** Shared error parser tests.

## Issue 3 — Authorization needs explicit regression coverage
**Risk:** Student accounts must not perform teacher-only course mutations.

**Fix:** Existing API integration tests cover this path; contract tests also verify that course CRUD endpoints are present.

## Debugging lessons
- Test authentication and authorization separately.
- Treat API error payloads as part of the integration contract.
- Add regression tests immediately after a defect is identified.
- Keep network concerns isolated from UI components.
