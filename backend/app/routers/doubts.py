from fastapi import APIRouter,Depends,HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import DoubtSession,DoubtMessage,Topic
from ..schemas import DoubtSessionCreate,DoubtMessageCreate,DoubtMessageOut
from ..security import current_user
from ..services import answer_doubt
router=APIRouter(prefix="/doubts",tags=["AI Doubt Solving"])

@router.post("/sessions",status_code=201)
def create_session(data:DoubtSessionCreate,user=Depends(current_user),db:Session=Depends(get_db)):
    if data.topic_id and not db.get(Topic,data.topic_id): raise HTTPException(404,"Topic not found")
    s=DoubtSession(user_id=user.id,**data.model_dump());db.add(s);db.commit();db.refresh(s)
    return {"id":s.id,"title":s.title,"topic_id":s.topic_id}

@router.get("/sessions")
def sessions(user=Depends(current_user),db:Session=Depends(get_db)):
    return db.query(DoubtSession).filter(DoubtSession.user_id==user.id).all()

@router.get("/sessions/{session_id}/messages",response_model=list[DoubtMessageOut])
def messages(session_id:int,user=Depends(current_user),db:Session=Depends(get_db)):
    s=db.get(DoubtSession,session_id)
    if not s or s.user_id!=user.id: raise HTTPException(404,"Session not found")
    return s.messages

@router.post("/sessions/{session_id}/messages",response_model=list[DoubtMessageOut])
def ask(session_id:int,data:DoubtMessageCreate,user=Depends(current_user),db:Session=Depends(get_db)):
    s=db.get(DoubtSession,session_id)
    if not s or s.user_id!=user.id: raise HTTPException(404,"Session not found")
    topic=db.get(Topic,s.topic_id) if s.topic_id else None
    user_msg=DoubtMessage(session_id=s.id,role="user",content=data.content)
    ai_msg=DoubtMessage(session_id=s.id,role="assistant",content=answer_doubt(data.content,topic.name if topic else "your course"))
    db.add_all([user_msg,ai_msg]);db.commit()
    return [user_msg,ai_msg]
