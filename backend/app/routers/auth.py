from fastapi import APIRouter,Depends,HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import User
from ..schemas import UserCreate,UserOut,Token
from ..security import hash_password,verify_password,make_token,current_user
router=APIRouter(prefix="/auth",tags=["Authentication"])

@router.post("/register",response_model=UserOut,status_code=201)
def register(data:UserCreate,db:Session=Depends(get_db)):
    if db.query(User).filter(User.email==data.email).first(): raise HTTPException(409,"Email already registered")
    # Public sign-up always creates a student; teacher accounts must be provisioned by an admin.
    u=User(name=data.name,email=data.email,password_hash=hash_password(data.password),role="student")
    db.add(u);db.commit();db.refresh(u);return u

@router.post("/login",response_model=Token)
def login(form:OAuth2PasswordRequestForm=Depends(),db:Session=Depends(get_db)):
    u=db.query(User).filter(User.email==form.username.strip().lower()).first()
    if not u or not verify_password(form.password,u.password_hash): raise HTTPException(401,"Incorrect email or password")
    return Token(access_token=make_token(u))

@router.get("/me",response_model=UserOut)
def me(user=Depends(current_user)): return user
