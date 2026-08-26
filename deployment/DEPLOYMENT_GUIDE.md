# StudyMate Week 6 — Deployment Guide

## 1. Recommended deployment architecture

- **Frontend:** Render Static Site (React/Vite)
- **Backend:** Render Web Service (FastAPI/Uvicorn)
- **Database:** Render PostgreSQL
- **AI layer:** configured through environment variables; `mock` provider can be used for a no-secret demonstration deployment.

This keeps frontend, API and database concerns separate and makes environment-specific configuration explicit.

## 2. Prepare the repository

1. Push the Week 6 project to a GitHub repository.
2. Do not commit `.env`, production secrets, passwords or API keys.
3. Keep `.env.production.example` files as templates only.
4. Confirm the frontend build works locally:
   ```bash
   cd frontend
   npm ci
   npm run build
   ```
5. Confirm the backend starts:
   ```bash
   cd backend
   pip install -r requirements.txt
   uvicorn app.main:app --reload
   ```

## 3. Deploy with Render

### Option A — Blueprint
1. Sign in to Render.
2. Create a new Blueprint from the GitHub repository.
3. Select `render.yaml` from the repository.
4. Review the three resources: `studymate-api`, `studymate-web`, and `studymate-db`.
5. Set the actual frontend URL in the backend `CORS_ORIGINS`.
6. Set the actual backend URL in the frontend `VITE_API_BASE_URL`.
7. Add any AI provider key only through Render's secret environment-variable UI.
8. Deploy.

### Option B — Manual resources
Create:
- a PostgreSQL database;
- a Python web service using `backend/`;
- a static site using `frontend/`.

Backend:
```text
Build:  pip install -r requirements.txt
Start:  uvicorn app.main:app --host 0.0.0.0 --port $PORT
Health: /health
```

Frontend:
```text
Build: npm ci && npm run build
Publish directory: frontend/dist
```

## 4. Environment variables

Backend:
- `DATABASE_URL`
- `JWT_SECRET`
- `ACCESS_TOKEN_EXPIRE_MINUTES`
- `CORS_ORIGINS`
- `AI_PROVIDER`
- `AI_API_KEY`
- `AI_BASE_URL`

Frontend:
- `VITE_API_BASE_URL`

Never expose backend secrets as `VITE_*` variables.

## 5. Post-deployment verification

Run the following checks in order:

1. Open the frontend URL.
2. Confirm the application loads without console errors.
3. Open the API `/health` endpoint.
4. Register or use the demo account.
5. Log in and verify a JWT is issued.
6. Load courses from the API.
7. Open a course/topic detail.
8. Submit a doubt and confirm the response.
9. Generate/submit a quiz and confirm grading.
10. Verify logout and protected-route behavior.
11. Inspect browser Network and Console panels for failed requests.
12. Record the real deployment URLs in `deployment/UAT_RESULTS.md`.

## 6. Common troubleshooting

### CORS error
Cause: frontend origin is not in `CORS_ORIGINS`.
Fix: add the exact deployed frontend origin and redeploy the backend.

### 404 from frontend API
Cause: incorrect `VITE_API_BASE_URL`.
Fix: ensure it ends at `/api/v1` and points to the deployed API.

### Database connection failure
Cause: invalid `DATABASE_URL`, unavailable database or incompatible driver.
Fix: verify the database service is running and the connection string matches the installed PostgreSQL driver.

### Application exits during startup
Check deployment logs for missing Python dependencies or invalid environment variables.

### 502/503 response
Check service logs, port binding, health-check path and startup command. The API must bind to `0.0.0.0` and the platform-provided `$PORT`.

### Frontend build fails
Run `npm ci && npm run build` locally and fix the first compiler error before redeploying.

### Authentication works locally but not remotely
Check that the production API URL is used by the frontend, JWT secret is set, browser requests reach the API, and CORS allows the deployed frontend.

## 7. Rollback

1. Identify the last known-good deployment/commit.
2. Redeploy that commit.
3. Verify `/health`, login and a core course flow.
4. Document the incident and root cause.
5. Fix the current branch before attempting another production release.
