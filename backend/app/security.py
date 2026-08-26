import os, base64, hashlib, hmac
from datetime import datetime,timedelta,timezone
import jwt
from fastapi import Depends,HTTPException,status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from .database import get_db
from .models import User

SECRET=os.getenv("JWT_SECRET","dev-only-change-me-please-use-a-32-byte-secret")
ALGO="HS256"
EXPIRE=int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES","60"))
oauth=OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")

def hash_password(value: str) -> str:
    salt=os.urandom(16)
    digest=hashlib.pbkdf2_hmac("sha256",value.encode(),salt,200_000)
    return "pbkdf2_sha256$200000$"+base64.b64encode(salt).decode()+"$"+base64.b64encode(digest).decode()

def verify_password(raw: str, encoded: str) -> bool:
    try:
        scheme,rounds,salt_b64,digest_b64=encoded.split("$")
        if scheme!="pbkdf2_sha256": return False
        salt=base64.b64decode(salt_b64); expected=base64.b64decode(digest_b64)
        actual=hashlib.pbkdf2_hmac("sha256",raw.encode(),salt,int(rounds))
        return hmac.compare_digest(actual,expected)
    except (ValueError,TypeError):
        return False

def make_token(user):
    payload={"sub":str(user.id),"role":user.role,"exp":datetime.now(timezone.utc)+timedelta(minutes=EXPIRE)}
    return jwt.encode(payload,SECRET,algorithm=ALGO)

def current_user(token:str=Depends(oauth),db:Session=Depends(get_db)):
    exc=HTTPException(status_code=status.HTTP_401_UNAUTHORIZED,detail="Invalid or expired authentication token")
    try:
        data=jwt.decode(token,SECRET,algorithms=[ALGO]); uid=int(data["sub"])
    except (jwt.PyJWTError,KeyError,ValueError,TypeError): raise exc
    user=db.get(User,uid)
    if not user: raise exc
    return user

def teacher_only(user=Depends(current_user)):
    if user.role!="teacher": raise HTTPException(403,"Teacher role required")
    return user
