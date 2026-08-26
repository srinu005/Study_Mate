from fastapi.testclient import TestClient
from app.main import app

def test_health():
    with TestClient(app) as client:
        r=client.get("/health")
        assert r.status_code==200
        assert r.json()["status"]=="ok"

def test_register_login():
    email="teststudent@example.com"
    with TestClient(app) as client:
        r=client.post("/api/v1/auth/register",json={"name":"Test Student","email":email,"password":"Student123!","role":"student"})
        assert r.status_code in (201,409)
        r=client.post("/api/v1/auth/login",data={"username":email,"password":"Student123!"})
        assert r.status_code==200
        assert "access_token" in r.json()

def test_courses_public():
    with TestClient(app) as client:
        r=client.get("/api/v1/courses")
        assert r.status_code==200
        assert isinstance(r.json(),list)

def test_validation():
    with TestClient(app) as client:
        r=client.post("/api/v1/auth/register",json={"name":"x","email":"bad","password":"short","role":"student"})
        assert r.status_code==422
