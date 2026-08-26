# Optimization Report

## Changes implemented
| Area | Optimization | Benefit |
|---|---|---|
| Front-end API | Centralized URL/header/error utilities | Less duplicated logic and consistent failures |
| Front-end network | Explicit HTTP status checks | Predictable failure handling |
| Backend authentication | PyJWT + salted PBKDF2-SHA256 | Fewer external runtime dependencies and explicit password hashing parameters |
| Backend lifecycle | FastAPI lifespan handler | Removes deprecated startup event API |
| Backend timestamps | Timezone-aware UTC timestamps | Avoids deprecated `datetime.utcnow()` |
| Backend testing | Unit + contract + API integration layers | Faster feedback and better fault isolation |
| Test execution | Node built-in test runner for frontend utilities | Lightweight reproducible frontend unit tests |
| Profiling | cProfile workload | Quantifies service-layer execution instead of making unsupported performance claims |

## Measured local profiling
The included workload calls `generate_questions("React Hooks & Effects", 10)` 5,000 times.

Observed in the build environment:
- 55,002 function calls
- ~0.014 seconds total
- `generate_questions` consumed ~0.013 seconds cumulative

This is a microbenchmark of the deterministic local service only. It is **not** a production AI/LLM latency benchmark.

## Production profiling methodology
For deployment, measure:
- API p50/p95/p99 latency
- Database query count and duration
- AI-provider latency
- Front-end bundle size
- Network waterfall
- Largest Contentful Paint
- Cumulative Layout Shift
- JavaScript long tasks

## Honest limitations
The frontend production build could not be executed in the current build environment because its Vite executable was unavailable and external package installation was blocked. The source and unit tests remain runnable with a normal `npm install` on the submission machine.
