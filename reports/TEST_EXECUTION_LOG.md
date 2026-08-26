# Week 5 Test Execution Log

## Backend — full API + unit + contract suite
Command:
```bash
cd backend
python -m pytest -q
```
**Result: PASS — 18 passed in 1.06s.**

Coverage includes authentication, registration validation, protected API access, course access, service logic, JWT generation/password hashing, endpoint contracts, and health checks.

## Frontend — unit test suite
Command:
```bash
cd frontend
npm test
```
**Result: PASS — 6 passed in 59 ms.**

Coverage includes URL construction, authorization headers, successful response handling, FastAPI error extraction, non-JSON error fallback, and unauthenticated headers.

## Python static compilation
Command:
```bash
python -m compileall -q app tests
```
**Result: PASS.**

## Performance profiling
Command:
```bash
python performance/profile_services.py
```
**Result: PASS.**

The generated cProfile report is stored at `reports/profile_services.txt`. The local workload completed 5,000 quiz-generation calls in approximately 0.014 seconds in the build environment.

## Frontend production build
Command:
```bash
npm run build
```
**Result: BLOCKED in the build environment.**

The environment's existing Vite executable was unavailable (`vite: Permission denied`) and package installation cannot reach the external package index. This is an environment/tooling limitation rather than an application test assertion failure. Run `npm install` followed by `npm run build` on the submission machine.

## Dependency change
The backend authentication implementation was hardened and simplified for this deliverable:
- JWT handling uses `PyJWT`.
- Passwords use salted PBKDF2-SHA256 from Python's standard library.
- The JWT secret example now requires a strong 32+ byte secret.

## Final automated status
**Backend tests: PASS**
**Frontend unit tests: PASS**
**Python compile checks: PASS**
**Performance profiling: PASS**
**Frontend build: environment-blocked**
