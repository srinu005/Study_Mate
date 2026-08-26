# StudyMate — Week 6 Deployment, Maintenance & Project Reflection

## Deliverable
This package contains the StudyMate full-stack application plus deployment configuration, maintenance documentation, UAT materials and a project reflection.

## Technology
- React/Vite frontend
- FastAPI backend
- SQLAlchemy
- PostgreSQL for production
- JWT authentication
- Render deployment configuration

## Local run
### Backend
```bash
cd backend
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS/Linux
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Week 6 documents
- `deployment/DEPLOYMENT_GUIDE.md`
- `deployment/MAINTENANCE_PLAN.md`
- `deployment/UAT_CHECKLIST.md`
- `deployment/UAT_RESULTS.md`
- `reports/PROJECT_REFLECTION.md`
- `render.yaml`
- `docker-compose.yml`

## Production configuration
Production secrets are never committed. Use:
- `backend/.env.production.example`
- `frontend/.env.production.example`

## Deployment
The included `render.yaml` defines the intended frontend, FastAPI backend and PostgreSQL resources. See `deployment/DEPLOYMENT_GUIDE.md`.

## Important
A public URL is not claimed unless an actual authenticated deployment has been performed. After deployment, record the real URLs and UAT results in `deployment/UAT_RESULTS.md`.
