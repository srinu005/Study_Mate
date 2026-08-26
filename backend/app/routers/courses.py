from fastapi import APIRouter,Depends,HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Course,Topic,Material
from ..schemas import CourseCreate,CourseOut,TopicCreate,TopicOut,MaterialCreate,MaterialOut
from ..security import current_user,teacher_only
router=APIRouter(prefix="/courses",tags=["Courses & Content"])

@router.get("",response_model=list[CourseOut])
def list_courses(db:Session=Depends(get_db)): return db.query(Course).all()

@router.post("",response_model=CourseOut,status_code=201)
def create_course(data:CourseCreate,user=Depends(teacher_only),db:Session=Depends(get_db)):
    c=Course(**data.model_dump(),owner_id=user.id);db.add(c);db.commit();db.refresh(c);return c

@router.get("/{course_id}",response_model=CourseOut)
def get_course(course_id:int,db:Session=Depends(get_db)):
    c=db.get(Course,course_id)
    if not c: raise HTTPException(404,"Course not found")
    return c

@router.put("/{course_id}",response_model=CourseOut)
def update_course(course_id:int,data:CourseCreate,user=Depends(teacher_only),db:Session=Depends(get_db)):
    c=db.get(Course,course_id)
    if not c: raise HTTPException(404,"Course not found")
    for k,v in data.model_dump().items(): setattr(c,k,v)
    db.commit();db.refresh(c);return c

@router.delete("/{course_id}",status_code=204)
def delete_course(course_id:int,user=Depends(teacher_only),db:Session=Depends(get_db)):
    c=db.get(Course,course_id)
    if not c: raise HTTPException(404,"Course not found")
    db.delete(c);db.commit()

@router.post("/{course_id}/topics",response_model=TopicOut,status_code=201)
def create_topic(course_id:int,data:TopicCreate,user=Depends(teacher_only),db:Session=Depends(get_db)):
    if not db.get(Course,course_id): raise HTTPException(404,"Course not found")
    t=Topic(course_id=course_id,**data.model_dump());db.add(t);db.commit();db.refresh(t);return t

@router.get("/{course_id}/topics",response_model=list[TopicOut])
def list_topics(course_id:int,db:Session=Depends(get_db)):
    if not db.get(Course,course_id): raise HTTPException(404,"Course not found")
    return db.query(Topic).filter(Topic.course_id==course_id).all()

@router.post("/topics/{topic_id}/materials",response_model=MaterialOut,status_code=201)
def create_material(topic_id:int,data:MaterialCreate,user=Depends(teacher_only),db:Session=Depends(get_db)):
    if not db.get(Topic,topic_id): raise HTTPException(404,"Topic not found")
    m=Material(topic_id=topic_id,**data.model_dump());db.add(m);db.commit();db.refresh(m);return m

@router.get("/topics/{topic_id}/materials",response_model=list[MaterialOut])
def list_materials(topic_id:int,db:Session=Depends(get_db)):
    if not db.get(Topic,topic_id): raise HTTPException(404,"Topic not found")
    return db.query(Material).filter(Material.topic_id==topic_id).all()
