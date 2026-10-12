# StudyMate — Week 5 Testing, Debugging & Optimization

This submission is based on the Week 4 integrated StudyMate full-stack application and adds a complete testing, debugging, and optimization layer.

## Technology
- Front end: React + Vite
- Back end: FastAPI + SQLAlchemy
- Backend tests: Pytest
- Frontend tests: Node.js built-in `node:test`
- Profiling: Python `cProfile`

## What was developed

### Backend
- Unit tests for quiz generation and validation.
- Security tests for password hashing and JWT generation.
- API integration tests for health, registration, login, validation, and course access.
- API contract tests for authentication, course CRUD, quizzes, doubts, and progress.
- Deterministic SQLite test database.
- Fixed test lifecycle so FastAPI startup creates the schema before TestClient requests.
- Replaced deprecated FastAPI startup event with the modern lifespan API.
- Replaced deprecated `datetime.utcnow()` defaults with timezone-aware UTC timestamps.
- Strengthened JWT secret guidance.
- Reduced authentication dependencies by using PyJWT and standard-library PBKDF2-SHA256 password hashing.

### Frontend
- Added a reusable API utility module.
- Added unit tests for URL creation, authentication headers, successful responses, and API error parsing.
- Improved API error handling so FastAPI `detail` messages reach the UI.
- Added explicit status handling for the seed request.
- Added a dependency-light frontend test command.

### Performance
- Added a reproducible `cProfile` workload.
- Profile output is saved in `reports/profile_services.txt`.
- Documented production profiling methodology and performance targets without inventing benchmark results.

## Test results

The final automated validation was executed successfully:

```text
Backend full suite: 18 passed
Frontend unit suite: 6 passed
Python compile check: passed
Performance profiling: passed
```

The included `run_tests.py` also reports the dependency-light backend + frontend test run as **PASSED**.

The Vite production build could not be executed in the build environment because the available Vite executable was unavailable (`vite: Permission denied`). On a normal development machine:

```bash
cd frontend
npm install
npm run build
```

## Run backend tests

```bash
cd backend
python -m venv .venv
```

Windows:
```bash
.venv\Scripts\activate
```

macOS/Linux:
```bash
source .venv/bin/activate
```

```bash
pip install -r requirements.txt
pytest -q
```

## Run frontend tests

```bash
cd frontend
npm install
npm test
```

## Run all Week 5 tests

From the project root:

```bash
python run_tests.py
```

## Run profiling

```bash
cd backend
python ../performance/profile_services.py
```

Output:
```text
reports/profile_services.txt
```

## Reports
- `reports/TEST_EXECUTION_LOG.md` — commands and actual results.
- `reports/DEBUGGING_REPORT.md` — defects, fixes, and lessons learned.
- `reports/OPTIMIZATION_REPORT.md` — optimization work and profiling.
- `reports/ACTUAL_RUN_RESULTS.txt` — captured final execution output.
- `reports/profile_services.txt` — cProfile results.
- `reports/README_WEEK5.md` — detailed testing strategy.

## Test rationale
Tests prioritize the highest-risk paths:
1. Authentication and password handling.
2. Authorization boundaries.
3. Request validation.
4. Core course/API integration.
5. Frontend HTTP error handling.
6. Application utility behavior.
7. Performance of deterministic service logic.

## Debugging workflow
1. Reproduce the problem.
2. Isolate the failing layer.
3. Add a regression test.
4. Apply the smallest safe fix.
5. Re-run focused tests.
6. Re-run the full suite.
7. Record the outcome and lesson learned.

## Submission structure

```text
StudyMate_Week4_FullStack/
├── backend/
│   ├── app/
│   ├── tests/
│   ├── docs/
│   ├── requirements.txt
│   └── pytest.ini
├── frontend/
│   ├── src/
│   ├── tests/
│   └── package.json
├── performance/
│   └── profile_services.py
├── reports/
└── run_tests.py
```
