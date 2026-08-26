from datetime import datetime, date, timezone
from sqlalchemy import String, Integer, Boolean, ForeignKey, DateTime, Date, Text, JSON
from sqlalchemy.orm import Mapped, mapped_column, relationship
from .database import Base

class User(Base):
    __tablename__="users"
    id: Mapped[int]=mapped_column(primary_key=True)
    name: Mapped[str]=mapped_column(String(120))
    email: Mapped[str]=mapped_column(String(255), unique=True, index=True)
    password_hash: Mapped[str]=mapped_column(String(255))
    role: Mapped[str]=mapped_column(String(20), default="student")
    created_at: Mapped[datetime]=mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))

class Course(Base):
    __tablename__="courses"
    id: Mapped[int]=mapped_column(primary_key=True)
    title: Mapped[str]=mapped_column(String(180))
    subject: Mapped[str]=mapped_column(String(100))
    level: Mapped[str]=mapped_column(String(50))
    description: Mapped[str]=mapped_column(Text, default="")
    owner_id: Mapped[int|None]=mapped_column(ForeignKey("users.id"), nullable=True)
    topics: Mapped[list["Topic"]]=relationship(back_populates="course", cascade="all, delete-orphan")

class Topic(Base):
    __tablename__="topics"
    id: Mapped[int]=mapped_column(primary_key=True)
    course_id: Mapped[int]=mapped_column(ForeignKey("courses.id", ondelete="CASCADE"))
    name: Mapped[str]=mapped_column(String(180))
    duration_minutes: Mapped[int]=mapped_column(Integer, default=20)
    course: Mapped["Course"]=relationship(back_populates="topics")
    materials: Mapped[list["Material"]]=relationship(back_populates="topic", cascade="all, delete-orphan")

class Material(Base):
    __tablename__="materials"
    id: Mapped[int]=mapped_column(primary_key=True)
    topic_id: Mapped[int]=mapped_column(ForeignKey("topics.id", ondelete="CASCADE"))
    title: Mapped[str]=mapped_column(String(180))
    type: Mapped[str]=mapped_column(String(30))
    url: Mapped[str]=mapped_column(String(500))
    topic: Mapped["Topic"]=relationship(back_populates="materials")

class Quiz(Base):
    __tablename__="quizzes"
    id: Mapped[int]=mapped_column(primary_key=True)
    topic_id: Mapped[int]=mapped_column(ForeignKey("topics.id"))
    title: Mapped[str]=mapped_column(String(180))
    generated_by: Mapped[str]=mapped_column(String(30), default="ai")
    questions: Mapped[list]=mapped_column(JSON, default=list)

class Attempt(Base):
    __tablename__="attempts"
    id: Mapped[int]=mapped_column(primary_key=True)
    user_id: Mapped[int]=mapped_column(ForeignKey("users.id"))
    quiz_id: Mapped[int]=mapped_column(ForeignKey("quizzes.id"))
    score: Mapped[int]=mapped_column(Integer)
    answers: Mapped[list]=mapped_column(JSON, default=list)
    completed_at: Mapped[datetime]=mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))

class DoubtSession(Base):
    __tablename__="doubt_sessions"
    id: Mapped[int]=mapped_column(primary_key=True)
    user_id: Mapped[int]=mapped_column(ForeignKey("users.id"))
    topic_id: Mapped[int|None]=mapped_column(ForeignKey("topics.id"), nullable=True)
    title: Mapped[str]=mapped_column(String(180), default="New doubt")
    created_at: Mapped[datetime]=mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))
    messages: Mapped[list["DoubtMessage"]]=relationship(back_populates="session", cascade="all, delete-orphan")

class DoubtMessage(Base):
    __tablename__="doubt_messages"
    id: Mapped[int]=mapped_column(primary_key=True)
    session_id: Mapped[int]=mapped_column(ForeignKey("doubt_sessions.id", ondelete="CASCADE"))
    role: Mapped[str]=mapped_column(String(20))
    content: Mapped[str]=mapped_column(Text)
    created_at: Mapped[datetime]=mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))
    session: Mapped["DoubtSession"]=relationship(back_populates="messages")

class StudyPlan(Base):
    __tablename__="study_plans"
    id: Mapped[int]=mapped_column(primary_key=True)
    user_id: Mapped[int]=mapped_column(ForeignKey("users.id"))
    topic_id: Mapped[int]=mapped_column(ForeignKey("topics.id"))
    planned_date: Mapped[date]=mapped_column(Date)
    status: Mapped[str]=mapped_column(String(30), default="planned")
    notes: Mapped[str]=mapped_column(Text, default="")
