from fastapi import APIRouter,Depends,HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Quiz,Attempt,Topic
from ..schemas import QuizCreate,QuizOut,GenerateQuizRequest,SubmitQuizRequest,AttemptOut
from ..security import current_user,teacher_only
from ..services import generate_questions
router=APIRouter(prefix="/quizzes",tags=["Quizzes"])

@router.post("",response_model=QuizOut,status_code=201)
def create_quiz(data:QuizCreate,user=Depends(teacher_only),db:Session=Depends(get_db)):
    if not db.get(Topic,data.topic_id): raise HTTPException(404,"Topic not found")
    q=Quiz(**data.model_dump());db.add(q);db.commit();db.refresh(q);return q

@router.get("",response_model=list[QuizOut])
def list_quizzes(topic_id:int|None=None,db:Session=Depends(get_db)):
    query=db.query(Quiz)
    return query.filter(Quiz.topic_id==topic_id).all() if topic_id else query.all()

@router.get("/{quiz_id}",response_model=QuizOut)
def get_quiz(quiz_id:int,db:Session=Depends(get_db)):
    q=db.get(Quiz,quiz_id)
    if not q: raise HTTPException(404,"Quiz not found")
    return q

@router.post("/generate",response_model=QuizOut,status_code=201)
def generate(data:GenerateQuizRequest,user=Depends(current_user),db:Session=Depends(get_db)):
    topic=db.get(Topic,data.topic_id)
    if not topic: raise HTTPException(404,"Topic not found")
    q=Quiz(topic_id=topic.id,title=f"AI Practice — {topic.name}",generated_by="ai",questions=generate_questions(topic.name,data.count))
    db.add(q);db.commit();db.refresh(q);return q

@router.post("/{quiz_id}/submit",response_model=AttemptOut)
def submit(quiz_id:int,data:SubmitQuizRequest,user=Depends(current_user),db:Session=Depends(get_db)):
    q=db.get(Quiz,quiz_id)
    if not q: raise HTTPException(404,"Quiz not found")
    if len(data.answers)!=len(q.questions): raise HTTPException(400,"Answer count must match question count")
    correct=sum(1 for i,x in enumerate(q.questions) if data.answers[i]==x.get("answer"))
    score=round(correct/len(q.questions)*100) if q.questions else 0
    a=Attempt(user_id=user.id,quiz_id=q.id,score=score,answers=data.answers);db.add(a);db.commit();db.refresh(a)
    return {"id":a.id,"quiz_id":a.quiz_id,"score":a.score,"correct":correct,"total":len(q.questions),"completed_at":a.completed_at}
