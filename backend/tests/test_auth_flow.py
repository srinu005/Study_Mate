import os, uuid
os.environ.setdefault("DATABASE_URL","sqlite:///./week5_integration.db")
os.environ.setdefault("JWT_SECRET","week5-test-secret-0123456789-abcdef")
from fastapi.testclient import TestClient
from sqlalchemy import text
from app.main import app
from app.database import engine

def _email(): return f"user-{uuid.uuid4().hex[:8]}@Example.com"
def _register(c,email,password="Student123!",name="Test  User",**extra):
    return c.post("/api/v1/auth/register",json={"name":name,"email":email,"password":password,**extra})

def test_register_stores_hashed_password_in_database():
    email=_email()
    with TestClient(app) as c:
        r=_register(c,email)
        assert r.status_code==201
        body=r.json()
        assert body["email"]==email.lower() and body["name"]=="Test User" and body["role"]=="student"
        assert "password" not in body and "password_hash" not in body
        with engine.connect() as conn:
            stored=conn.execute(text("select password_hash from users where email=:e"),{"e":email.lower()}).scalar_one()
        assert stored.startswith("pbkdf2_sha256$") and "Student123!" not in stored

def test_login_then_me_returns_profile():
    email=_email()
    with TestClient(app) as c:
        _register(c,email)
        r=c.post("/api/v1/auth/login",data={"username":email.upper(),"password":"Student123!"})
        assert r.status_code==200
        token=r.json()["access_token"]
        me=c.get("/api/v1/auth/me",headers={"Authorization":f"Bearer {token}"})
        assert me.status_code==200 and me.json()["email"]==email.lower()

def test_duplicate_email_rejected_case_insensitively():
    email=_email()
    with TestClient(app) as c:
        assert _register(c,email).status_code==201
        assert _register(c,email.upper()).status_code==409

def test_wrong_password_and_unknown_user_get_same_401():
    email=_email()
    with TestClient(app) as c:
        _register(c,email)
        a=c.post("/api/v1/auth/login",data={"username":email,"password":"Wrong123!"})
        b=c.post("/api/v1/auth/login",data={"username":"nobody@example.com","password":"Wrong123!"})
        assert a.status_code==b.status_code==401 and a.json()==b.json()

def test_weak_passwords_rejected():
    with TestClient(app) as c:
        assert _register(c,_email(),password="onlyletters").status_code==422
        assert _register(c,_email(),password="12345678").status_code==422

def test_public_signup_cannot_create_teacher():
    with TestClient(app) as c:
        r=_register(c,_email(),role="teacher")
        assert r.status_code==201 and r.json()["role"]=="student"

def test_me_requires_token():
    with TestClient(app) as c:
        assert c.get("/api/v1/auth/me").status_code==401

def test_cors_allows_configured_origin_preflight():
    with TestClient(app) as c:
        r=c.options("/api/v1/auth/login",headers={"Origin":"http://localhost:5173","Access-Control-Request-Method":"POST"})
        assert r.status_code==200 and r.headers.get("access-control-allow-origin") in ("*","http://localhost:5173")
