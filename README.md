# StudyMate: Personalized Learning Platform

StudyMate is a full-stack learning platform where students register, browse courses and topics, ask doubts in a chat, take generated quizzes and track their progress. A **React (Vite)** front end talks to a **FastAPI + SQLAlchemy** back end, so every screen runs on live data from the database.

Built as a Junior Full Stack Developer internship project at **YuvaIntern**, with the focus on **front-end and back-end integration**: one API client, JWT authentication, async data fetching and graceful error handling.

> **Demo video:** [`demo/week4_integration_demo.mp4`](demo/week4_integration_demo.mp4) (about 45 seconds)
> **Live deployment:** _add your Render URL here after deploying_

---

## Features

- **Authentication:** register, log in, session restore on reload, logout, and automatic logout when a token expires
- **Courses and topics:** course library and course detail pages loaded from the API
- **Doubt-solving chat:** ask a question and get an answer, with the full conversation stored per user
- **Quizzes:** generate a quiz for a topic, submit answers and get a score
- **Progress tracking:** quizzes taken, doubts asked and average score, refreshed every time the page opens
- **Error handling:** readable messages for validation errors, wrong credentials, duplicate emails, expired sessions and an unreachable API; the app never crashes

---

## Tech Stack

| Layer | Technology |
|---|---|
| Front end | React, Vite, lucide-react, plain CSS |
| Back end | FastAPI, SQLAlchemy 2, Pydantic, PyJWT |
| Database | SQLite (local), PostgreSQL (production) |
| Auth | JWT bearer tokens, PBKDF2-SHA256 password hashing |
| Testing | Pytest (back end), Node `node:test` (front end) |
| DevOps | Docker Compose, Render |

---

## Architecture

```
 Browser (React + Vite, :5173)                    FastAPI (:8000)                  Database
┌───────────────────────────────┐   JSON / HTTPS  ┌──────────────────────┐   SQLAlchemy   ┌────────────┐
│ App.jsx  Auth.jsx             │ ──────────────► │ /api/v1/auth/*       │ ─────────────► │ SQLite     │
│  state: user, courses, topics │   Bearer JWT    │ /api/v1/courses/*    │                │ (local)    │
│  progress, loading, apiError  │ ◄────────────── │ /api/v1/doubts/*     │ ◄───────────── │ PostgreSQL │
│ api.js  → api-utils.js        │                 │ /api/v1/quizzes/*    │                │ (Render)   │
└───────────────────────────────┘                 │ /api/v1/progress     │                └────────────┘
                                                  └──────────────────────┘
```

**Key design choices**
- `frontend/src/api.js` is the **only** file that calls `fetch`. It builds URLs from `VITE_API_BASE_URL`, attaches the `Authorization` header and parses errors.
- State is plain React state in `App.jsx`, passed down as props. No extra state library is needed at this size.
- Data loads with `async/await` inside `useEffect` hooks, and progress is re-fetched whenever the Dashboard or Progress page opens.

---

## Project Structure

```
backend/
  app/            main.py · models.py · schemas.py · security.py · services.py · routers/
  tests/          Pytest suites
frontend/
  src/            App.jsx · Auth.jsx · api.js · api-utils.js
demo/             screen-capture video
render.yaml       Render deployment config
docker-compose.yml
```

---

## Getting Started

**Requirements:** Python 3.11+ and Node.js 18+

### 1. Clone

```bash
git clone https://github.com/srinu005/<repo-name>.git
cd <repo-name>
```

### 2. Back end (terminal 1)

```bash
cd backend
python -m venv .venv
# Windows:      .venv\Scripts\activate
# macOS/Linux:  source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --port 8000
```

- Swagger UI: http://127.0.0.1:8000/docs
- Health check: http://127.0.0.1:8000/health
- The SQLite file and all tables are created automatically on first start. A 404 at `/` is normal because the API has no page there.

### 3. Front end (terminal 2)

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**, click **Sign up**, create an account and you are in.

### Optional: Docker

```bash
docker compose up --build   # API + PostgreSQL
```

---

## Configuration

Copy `backend/.env.example` and `frontend/.env.example` to get started.

| Variable | Where | Default | Purpose |
|---|---|---|---|
| `VITE_API_BASE_URL` | front end | `http://127.0.0.1:8000/api/v1` | API address baked into the build |
| `DATABASE_URL` | back end | `sqlite:///./studymate.db` | Database connection (`postgres://` URLs are converted automatically) |
| `JWT_SECRET` | back end | dev-only value | **Set a long random value in production** |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | back end | `60` | Token lifetime |
| `CORS_ORIGINS` | back end | `*` | Comma-separated allowed front-end origins |

---

## API Overview

| Screen | Endpoints |
|---|---|
| Sign up, log in, session restore | `POST /auth/register` · `POST /auth/login` · `GET /auth/me` |
| Starter content | `POST /seed` (idempotent) |
| Dashboard, course library | `GET /courses` · `GET /courses/{id}/topics` · `GET /progress` |
| Ask a doubt | `POST /doubts/sessions` · `POST /doubts/sessions/{id}/messages` |
| Quiz | `POST /quizzes/generate` · `POST /quizzes/{id}/submit` |
| Progress | `GET /progress` |

All paths are under `/api/v1`. Interactive docs are at `/docs`.

---

## Error Handling

| Situation | What the user sees |
|---|---|
| Invalid form input | Field-level messages before any request is sent |
| Validation error from the API (422) | Readable text, e.g. "Password must contain at least one letter and one number" |
| Wrong email or password (401) | "Incorrect email or password" (same message for unknown user and wrong password) |
| Email already registered (409) | "Email already registered" |
| Expired or invalid token | Session cleared, redirect to login with "Your session has expired" |
| API unreachable | A friendly message or banner; the app does not crash |
| Quiz generation fails | Falls back to a built-in sample quiz |

---

## Testing

```bash
cd backend  && pytest -q       # 26 tests
cd frontend && npm test        # 7 tests
cd frontend && npm run build   # production build check
```

- **Back end (26):** registration, hashed password storage, login, duplicate and weak-password handling, `/auth/me`, CORS preflight, courses, quizzes, doubts and progress
- **Front end (7):** URL building, auth headers and error parsing
- **End to end:** sign up, dashboard, courses, topics, ask a doubt, simulated API outage, quiz, progress counters, logout, failed login, login (recorded in the demo video)

---

## Integration Challenges Solved

| Problem | Fix |
|---|---|
| Blank page when opening a course: the API returns `{name, duration_minutes}` but the UI read fields that did not exist | Normalize topics after fetching |
| Progress showed 0 quizzes and 0 doubts after use | Re-fetch `GET /progress` whenever the page opens |
| Quiz sent a course ID where a topic ID was expected | Look up the course's first topic, then generate the quiz |
| Front end ignored its API URL setting (`VITE_API_URL` vs `VITE_API_BASE_URL`) | Client accepts both, and `.env.example` documents the name |
| Errors showed as `[object Object]` | `parseApiError` joins the 422 message array (unit-tested) |
| CORS blocked cross-origin calls | Back end now reads `CORS_ORIGINS` |
| Hard-coded demo login | Replaced with real registration, login, token restore and auto-logout |
| `postgres://` URL and missing driver on Render | Added `psycopg2-binary` and convert the URL scheme |

---

## Deployment

`render.yaml` defines the API (with a PostgreSQL database) and the static front end.

1. Deploy both services on Render.
2. Set `VITE_API_BASE_URL` on the static site to `https://<your-api>.onrender.com/api/v1`.
3. Set `CORS_ORIGINS` on the API to the front-end URL.
4. Redeploy the static site.

See `deployment/DEPLOYMENT_GUIDE.md` for details.

---

## Known Limitations

- The **AI tutor and quiz generator are rule-based templates** in `backend/app/services.py`, not a language model. That file is the single place to plug in a real LLM provider.
- Some dashboard widgets are **static placeholders** (weekly bars, today's plan, weak topics, score trend). Per-topic completion is not tracked, so course progress shows 0%.
- Public sign-up always creates **student** accounts. Teacher accounts must be created in the database.
- `POST /seed` is public and creates demo accounts. **Remove them before a public deployment.**
- The JWT is stored in `localStorage` and `CORS_ORIGINS` defaults to `*`. Tighten both for production.

---

## Roadmap

- [ ] Connect the tutor and quiz generator to a real LLM (for example Google Gemini)
- [ ] Track per-topic completion and real course progress
- [ ] Back-end endpoints for the dashboard widgets
- [ ] Teacher dashboard and role-based access
- [ ] Move the token to an HTTP-only cookie
[GitHub](https://github.com/srinu005) · [LinkedIn](https://www.linkedin.com/in/sreenivas5710613b9) · [Portfolio](https://srinup.netlify.app/)

Built during the Junior Full Stack Developer internship at YuvaIntern.
