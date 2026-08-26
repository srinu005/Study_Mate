from fastapi import APIRouter,Depends
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Attempt,DoubtMessage,DoubtSession
from ..security import current_user
router=APIRouter(prefix="/progress",tags=["Progress & Analytics"])

@router.get("")
def progress(user=Depends(current_user),db:Session=Depends(get_db)):
    attempts=db.query(Attempt).filter(Attempt.user_id==user.id).all()
    avg=round(sum(a.score for a in attempts)/len(attempts)) if attempts else 0
    session_ids=[s.id for s in db.query(DoubtSession).filter(DoubtSession.user_id==user.id).all()]
    doubts=db.query(DoubtMessage).filter(DoubtMessage.role=="user",DoubtMessage.session_id.in_(session_ids)).count() if session_ids else 0
    return {"user_id":user.id,"quizzes_taken":len(attempts),"average_score":avg,"scores_over_time":[a.score for a in attempts],"doubts_asked":doubts,"weak_topics":[]}
