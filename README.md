# StudyMate — Week 4: Front-End & Back-End Integration

StudyMate is a personalized learning platform. This submission connects the **React (Vite)** front end to the **FastAPI + SQLAlchemy** back end so that every screen runs on live data from the database: registration and login, courses and topics, an AI doubt-solving chat, generated quizzes and progress analytics.

> **Demo video:** [`demo/week4_integration_demo.mp4`](demo/week4_integration_demo.mp4) (screen capture, about 45 seconds).
> **Live deployment:** _add your Render URL here after deploying (see "Deployment")._
> Later-week documentation: [`README_WEEK5.md`](README_WEEK5.md) (testing & optimization), [`README_WEEK6.md`](README_WEEK6.md) (deployment).

---

## 1. Architecture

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

| Layer | Technology |
|---|---|
| Front end | React, Vite, lucide-react icons, plain CSS |
| Back end | FastAPI, SQLAlchemy 2, Pydantic, PyJWT |
| Database | SQLite for local development, PostgreSQL in production (`DATABASE_URL`) |
| Auth | JWT bearer tokens, PBKDF2-SHA256 password hashes |
| Tests | Pytest (back end), Node `node:test` (front end) |

```
backend/app/   main.py · models.py · schemas.py · security.py · services.py · routers/
backend/tests/ pytest suites
frontend/src/ App.jsx (pages + state) · Auth.jsx (login/register) · api.js (API client) · api-utils.js
demo/          screen-capture video
```

---

## 2. Run the whole application locally

**Requirements:** Python 3.11+ and Node.js 18+.

### Step 1: Back end (terminal 1)
```bash
cd backend
python -m venv .venv
# Windows:      .venv\Scripts\activate
# macOS/Linux:  source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --port 8000
```
- API docs (Swagger UI): http://127.0.0.1:8000/docs
- Health check: http://127.0.0.1:8000/health
- The SQLite file `studymate.db` and all tables are created automatically on first start. The API has no page at `/` (404 there is normal).

### Step 2: Front end (terminal 2)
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

### Configuration (optional)
| Variable | Where | Default | Purpose |
|---|---|---|---|
| `VITE_API_BASE_URL` | frontend `.env` | `http://127.0.0.1:8000/api/v1` | API address baked into the front-end build |
| `DATABASE_URL` | backend | `sqlite:///./studymate.db` | Database connection (`postgres://` URLs are converted automatically) |
| `JWT_SECRET` | backend | dev-only value | **Set a long random value in production** |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | backend | `60` | Token lifetime |
| `CORS_ORIGINS` | backend | `*` | Comma-separated allowed front-end origins |

Copy `frontend/.env.example` and `backend/.env.example` to start.

### Run the tests
```bash
cd backend && pytest -q          # 26 tests
cd frontend && npm test          # 7 tests
cd frontend && npm run build     # production build check
```

---

## 3. How the integration was done

1. **Reviewed the contract.** Listed every endpoint from `/docs` (OpenAPI) and mapped each one to the screen that needs it (table below) before writing any glue code.
2. **One API client.** `frontend/src/api.js` is the only place that calls `fetch`. It builds URLs from `VITE_API_BASE_URL`, attaches `Authorization: Bearer <token>`, parses errors (`api-utils.js`) and returns JSON. Components call `api.getCourses()`, `api.askDoubt(...)` and so on, never `fetch` directly.
3. **Authentication flow.** Register (`POST /auth/register`) → login (`POST /auth/login`) → the token is kept in memory and `localStorage` → `GET /auth/me` loads the profile. On a page reload the token is used to restore the session. Pages other than the landing, login and register screens render only when a user is loaded.
4. **Asynchronous data fetching.** Data loads with `async/await` inside `useEffect` hooks: courses plus lesson counts and progress after login, topics when a course opens, a doubt session when the chat opens, and a generated quiz when the quiz opens. Progress is re-fetched each time the Dashboard or Progress page is opened, so counters are never stale.
5. **State management.** Plain React state in `App.jsx` (`user`, `courses`, `progress`, `loading`, `apiError`, `page`) passed down as props. Page-local state (chat messages, quiz answers, form fields) lives in its own component. No extra state library is needed at this size.
6. **Graceful error handling** (see table in section 5), then end-to-end testing from the UI and the API.

### Screen → endpoint map
| Screen | Calls |
|---|---|
| Sign up / Log in / session restore | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Starter content | `POST /seed` (idempotent: creates the sample course and demo accounts once) |
| Dashboard, Course Library | `GET /courses`, `GET /courses/{id}/topics`, `GET /progress` |
| Course detail | `GET /courses/{id}/topics` |
| Ask AI (chat) | `POST /doubts/sessions`, `POST /doubts/sessions/{id}/messages` |
| Quiz | `GET /courses/{id}/topics`, `POST /quizzes/generate`, `POST /quizzes/{id}/submit` |
| Progress | `GET /progress` |

---

## 4. Data flow example (asking a doubt)

`Chat` mounts → `POST /doubts/sessions` (session saved for the user) → user types a question → `POST /doubts/sessions/{id}/messages` → the back end stores the user message and the answer in `doubt_messages` and returns both → the UI renders them → `GET /progress` later counts it under "Doubts asked".

---

## 5. Error handling

| Situation | What the user sees |
|---|---|
| Invalid form input | Field-level messages before any request is sent |
| Validation error from the API (422) | Readable text, e.g. "Password must contain at least one letter and one number" |
| Wrong email or password (401) | "Incorrect email or password" on the login form (same message for unknown user and wrong password) |
| Email already registered (409) | "Email already registered" |
| Expired or invalid token (401 on a protected call) | Session cleared, redirected to login with "Your session has expired" |
| API unreachable | Login/register: "Could not connect to the StudyMate API…". Chat: a friendly in-chat message. Other pages: a red banner. The app does not crash. |
| Quiz generation fails | Falls back to a built-in sample quiz so the page still works |

---

## 6. Challenges and solutions

| # | Challenge | Solution |
|---|---|---|
| 1 | **Blank page when opening a course.** The API returns topics as `{name, duration_minutes}` but the UI read `t.status.toLowerCase()` and `t.duration`, which do not exist, so React crashed. | Normalize each topic after fetching (`duration` from `duration_minutes`, default status "Not started"). Lesson counts now come from the API. |
| 2 | **Progress page showed 0 quizzes / 0 doubts** after using the app, because progress was fetched only once at login. | Re-fetch `GET /progress` whenever the Dashboard or Progress page opens; "Average score" now comes from the API instead of a hard-coded value. |
| 3 | **Quiz used the wrong ID.** The course ID was sent as a topic ID, and a string ID (`"react"`) caused a 422. | Look up the course's first topic with `GET /courses/{id}/topics` and generate the quiz for that topic; navigation now passes real numeric course IDs. |
| 4 | **Frontend ignored its API URL setting.** The code read `VITE_API_URL`, while the deploy config set `VITE_API_BASE_URL`. | The client now accepts both, and `.env.example` documents the name. |
| 5 | **Error text showed as `[object Object]`.** FastAPI returns validation errors (422) as an array. | `parseApiError` joins the array's messages into one readable sentence (unit-tested). |
| 6 | **CORS.** Browsers block calls from another origin; the deploy files set `CORS_ORIGINS` but the code never read it. | Back end now reads `CORS_ORIGINS` (default `*` for local use). |
| 7 | **Hard-coded demo login.** The original app silently logged in as a fixed demo student. | Replaced with real registration and login backed by the `users` table. Added `GET /auth/me`, token restore on reload, logout and automatic logout on 401. |
| 8 | **JSX syntax error** (an unclosed `<div>` in the Progress page) stopped Vite compiling. | Added the missing closing tag; the build is part of the verification steps. |
| 9 | **PostgreSQL in production.** Render gives a `postgres://` URL and the driver was missing. | Added `psycopg2-binary` and converted the URL scheme in `database.py`. |
| 10 | **Servers/ports confusion** (opening :8000 gives a 404 on `/`). | Documented that the UI is on :5173 and the API docs are at `/docs`. |

---

## 7. Testing and validation

- **Back end:** 26 Pytest tests cover registration, hashed storage, login, duplicate and weak-password handling, `/auth/me`, CORS preflight, courses, quizzes, doubts and progress.
- **Front end:** 7 unit tests for URL building, auth headers and error parsing.
- **End-to-end (manual and scripted browser run, recorded in the demo video):** sign up → dashboard → courses → course topics → ask a doubt → simulated API outage → quiz → progress counters → logout → failed login → login.

---

## 8. Known limitations (honest notes)

- The **AI tutor and quiz generator are rule-based templates** in `backend/app/services.py`, not a language model. That file is the single place to plug in a real LLM provider.
- Some dashboard widgets are **static placeholders** (weekly progress bars, "today's plan", weak-topic lists, score trend chart). There is no back-end API for them yet. Per-topic completion is not tracked, so course progress shows 0%.
- Public sign-up always creates **student** accounts. Teacher accounts must be created directly in the database.
- `POST /seed` is public and creates demo accounts (`student@studymate.local`, `teacher@studymate.local`). **Remove the demo users before a public deployment.**
- The JWT is stored in `localStorage` (simple, but exposed to XSS); `CORS_ORIGINS` defaults to `*`.

---

## 9. Deployment (optional)

`render.yaml` defines the API (with a PostgreSQL database) and the static front end. After the first deploy, set `VITE_API_BASE_URL` on the static site to `https://<your-api>.onrender.com/api/v1`, set `CORS_ORIGINS` on the API to the front-end URL, then redeploy the static site. See `deployment/DEPLOYMENT_GUIDE.md`.
