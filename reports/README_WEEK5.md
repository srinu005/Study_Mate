# StudyMate Week 5 — Testing, Debugging & Optimization

## Objective
This week validates the integrated StudyMate application from the front-end, back-end, and API-contract perspectives. The test suite is intentionally split so fast unit/contract tests can run even when a full external service stack is unavailable.

## Testing strategy

### 1. Backend unit tests — Pytest
Tests cover:
- AI quiz question generation count and structure
- Topic grounding in generated questions
- Doubt-answer context
- Pydantic registration validation
- Quiz generation limits
- Empty doubt-message validation

### 2. Backend API contract tests — Pytest
The tests verify that the implemented route modules expose:
- Authentication registration/login
- Course CRUD
- Quiz generation/submission
- Doubt sessions/messages
- Progress analytics

### 3. Frontend unit tests — Node test runner
The tests cover the reusable HTTP utility layer:
- URL construction
- Authorization header construction
- FastAPI `detail` error extraction
- Non-JSON error fallback
- Successful response handling

Node's built-in test runner is used for a dependency-light reproducible test command. This complements the React/Vite application without requiring a browser or network.

### 4. Full integration tests
The original Week 4 FastAPI endpoint tests remain in `backend/tests/test_api.py`. Run the complete suite after installing backend dependencies. These tests exercise TestClient, authentication, protected routes, and database-backed API behavior.

## Running everything

### Backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
pytest -q
```

### Frontend
```bash
cd frontend
npm install
npm test
```

### One-command runner
From the project root:
```bash
python run_tests.py
```

## Debugging process
1. Reproduce a failure with the smallest test.
2. Classify it as validation, authentication, authorization, routing, data, UI, or network error.
3. Inspect the request/response boundary.
4. Add a regression test before changing behavior.
5. Re-run focused tests, then the full suite.
6. Check build/lint/runtime behavior manually.

## Error handling improvements
The front-end API layer now:
- centralizes URL/header construction,
- extracts FastAPI `detail` messages,
- throws readable errors for failed requests,
- handles HTTP 204 responses,
- reports seed-request failures instead of silently accepting them.

## Optimization work
- Reusable API utility functions reduce duplicated request logic.
- Backend database sessions remain centralized through the dependency.
- Role checks remain centralized in `teacher_only`.
- Test suites separate fast unit/contract tests from dependency-heavy integration tests.
- Network calls are mocked/isolated at the front-end utility boundary during unit testing.

## Profiling
`performance/profile_services.py` profiles the quiz-generation service using Python's `cProfile`. It creates `reports/profile_services.txt`.

Production profiling should additionally measure API p50/p95/p99 latency, SQL query counts, browser network waterfalls, JavaScript bundle size, and Core Web Vitals.

## Limitations
A full API test run requires the packages listed in `backend/requirements.txt` and a working package index. If the local environment cannot install dependencies, the dependency-light unit and contract suites still provide executable coverage and the failure is recorded in `reports/TEST_EXECUTION_LOG.md`.
