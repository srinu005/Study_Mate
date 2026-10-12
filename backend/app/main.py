from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import Base,engine,SessionLocal
from .models import User,Course,Topic,Material
from .security import hash_password
from .routers import auth,courses,quizzes,doubts,study_plans,progress

@asynccontextmanager
async def lifespan(app):
    Base.metadata.create_all(bind=engine)
    yield

app=FastAPI(title="StudyMate API",version="1.0.0",description="REST API for the StudyMate personalized learning platform.", lifespan=lifespan)
import os
_origins=[o.strip() for o in os.getenv("CORS_ORIGINS","*").split(",") if o.strip()] or ["*"]
app.add_middleware(CORSMiddleware,allow_origins=_origins,allow_credentials=_origins!=["*"],allow_methods=["*"],allow_headers=["*"])
app.include_router(auth.router,prefix="/api/v1")
app.include_router(courses.router,prefix="/api/v1")
app.include_router(quizzes.router,prefix="/api/v1")
app.include_router(doubts.router,prefix="/api/v1")
app.include_router(study_plans.router,prefix="/api/v1")
app.include_router(progress.router,prefix="/api/v1")


@app.get("/health",tags=["System"])
def health(): return {"status":"ok","service":"studymate-api"}

@app.post("/api/v1/seed",tags=["System"])
def seed():
    db=SessionLocal()
    try:
        if db.query(User).filter(User.email=="teacher@studymate.local").first(): return {"message":"Demo data already exists"}
        teacher=User(name="Demo Teacher",email="teacher@studymate.local",password_hash=hash_password("Teacher123!"),role="teacher")
        student=User(name="Demo Student",email="student@studymate.local",password_hash=hash_password("Student123!"),role="student")
        db.add_all([teacher,student]);db.flush()
        c=Course(title="React & Front-End Development",subject="Computer Science",level="Intermediate",description="Components, state, hooks and modern front-end development.",owner_id=teacher.id)
        db.add(c);db.flush()
        t=Topic(course_id=c.id,name="Hooks & Effects",duration_minutes=28);db.add(t);db.flush()
        db.add(Material(topic_id=t.id,title="Hooks study notes",type="pdf",url="https://example.com/studymate/hooks.pdf"))
        db.commit()
        return {"message":"Demo data created","student_email":"student@studymate.local","teacher_email":"teacher@studymate.local","passwords":"Student123! / Teacher123!"}
    finally: db.close()
