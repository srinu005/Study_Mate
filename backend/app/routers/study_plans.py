from fastapi import APIRouter,Depends,HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import StudyPlan,Topic
from ..schemas import StudyPlanCreate,StudyPlanOut
from ..security import current_user
router=APIRouter(prefix="/study-plans",tags=["Study Planner"])

@router.get("",response_model=list[StudyPlanOut])
def list_plans(user=Depends(current_user),db:Session=Depends(get_db)):
    return db.query(StudyPlan).filter(StudyPlan.user_id==user.id).all()

@router.post("",response_model=StudyPlanOut,status_code=201)
def create_plan(data:StudyPlanCreate,user=Depends(current_user),db:Session=Depends(get_db)):
    if not db.get(Topic,data.topic_id): raise HTTPException(404,"Topic not found")
    p=StudyPlan(user_id=user.id,**data.model_dump());db.add(p);db.commit();db.refresh(p);return p

@router.patch("/{plan_id}",response_model=StudyPlanOut)
def update_plan(plan_id:int,status:str,user=Depends(current_user),db:Session=Depends(get_db)):
    p=db.get(StudyPlan,plan_id)
    if not p or p.user_id!=user.id: raise HTTPException(404,"Study plan not found")
    if status not in {"planned","in_progress","completed","skipped"}: raise HTTPException(422,"Invalid status")
    p.status=status;db.commit();db.refresh(p);return p

@router.delete("/{plan_id}",status_code=204)
def delete_plan(plan_id:int,user=Depends(current_user),db:Session=Depends(get_db)):
    p=db.get(StudyPlan,plan_id)
    if not p or p.user_id!=user.id: raise HTTPException(404,"Study plan not found")
    db.delete(p);db.commit()
