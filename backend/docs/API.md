# StudyMate API Documentation

Base URL: `/api/v1`

## Authentication
### POST `/auth/register`
Creates a student or teacher.
```json
{"name":"Student","email":"student@example.com","password":"Student123!","role":"student"}
```
Response: `201 UserOut`.

### POST `/auth/login`
OAuth2 form fields: `username` (email), `password`.
Response:
```json
{"access_token":"JWT","token_type":"bearer"}
```

Use `Authorization: Bearer <JWT>` for protected endpoints.

## Courses
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| GET | `/courses` | No | List courses |
| POST | `/courses` | Teacher | Create course |
| GET | `/courses/{course_id}` | No | Get course |
| PUT | `/courses/{course_id}` | Teacher | Update course |
| DELETE | `/courses/{course_id}` | Teacher | Delete course |
| GET | `/courses/{course_id}/topics` | No | List topics |
| POST | `/courses/{course_id}/topics` | Teacher | Create topic |
| GET | `/courses/topics/{topic_id}/materials` | No | List materials |
| POST | `/courses/topics/{topic_id}/materials` | Teacher | Add material |

## Quizzes
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| GET | `/quizzes` | No | List quizzes; optional `topic_id` |
| GET | `/quizzes/{quiz_id}` | No | Get quiz |
| POST | `/quizzes` | Teacher | Create teacher-authored quiz |
| POST | `/quizzes/generate` | User | Generate AI quiz |
| POST | `/quizzes/{quiz_id}/submit` | User | Grade submission and save attempt |

Generate:
```json
{"topic_id":1,"count":5}
```
Submit:
```json
{"answers":[0,1,0,2,0]}
```

## AI Doubts
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| POST | `/doubts/sessions` | User | Start doubt session |
| GET | `/doubts/sessions` | User | List own sessions |
| GET | `/doubts/sessions/{id}/messages` | User | Get conversation |
| POST | `/doubts/sessions/{id}/messages` | User | Add question + generated answer |

Question body:
```json
{"content":"Explain useEffect simply."}
```

## Study Planner
| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| GET | `/study-plans` | User | List own plans |
| POST | `/study-plans` | User | Create plan |
| PATCH | `/study-plans/{id}?status=completed` | User | Update status |
| DELETE | `/study-plans/{id}` | User | Delete plan |

Create:
```json
{"topic_id":1,"planned_date":"2026-08-27","notes":"Review hooks"}
```

## Progress
### GET `/progress`
Returns:
```json
{
  "user_id":2,
  "quizzes_taken":3,
  "average_score":78,
  "scores_over_time":[70,80,84],
  "doubts_asked":0,
  "weak_topics":[]
}
```

## System
- GET `/health` — health check.
- POST `/api/v1/seed` — creates safe local demo data once.

## Error format
FastAPI returns standard JSON errors, for example:
```json
{"detail":"Course not found"}
```
Validation failures return HTTP 422 with field-level details.

## Design decisions
The Week 1 architecture calls for JWT role permissions, CRUD for courses/topics/materials, quiz generation/grading, a dedicated doubt-solving service, PostgreSQL for relational data, Redis for AI endpoint rate limiting, and S3-compatible storage for course materials. This API keeps those boundaries explicit while using SQLite locally for zero-setup evaluation. fileciteturn1file0L72-L97
