from datetime import date, datetime
from pydantic import BaseModel, ConfigDict, EmailStr, Field

class UserCreate(BaseModel):
    name:str=Field(min_length=2,max_length=120)
    email:EmailStr
    password:str=Field(min_length=8,max_length=128)
    role:str=Field(default="student", pattern="^(student|teacher)$")
class UserOut(BaseModel):
    model_config=ConfigDict(from_attributes=True)
    id:int; name:str; email:EmailStr; role:str; created_at:datetime
class Token(BaseModel): access_token:str; token_type:str="bearer"

class CourseCreate(BaseModel):
    title:str=Field(min_length=2,max_length=180); subject:str; level:str; description:str=""
class CourseOut(CourseCreate):
    model_config=ConfigDict(from_attributes=True)
    id:int; owner_id:int|None=None
class TopicCreate(BaseModel):
    name:str=Field(min_length=2,max_length=180); duration_minutes:int=Field(default=20,ge=1,le=600)
class TopicOut(TopicCreate):
    model_config=ConfigDict(from_attributes=True)
    id:int; course_id:int
class MaterialCreate(BaseModel):
    title:str; type:str; url:str
class MaterialOut(MaterialCreate):
    model_config=ConfigDict(from_attributes=True)
    id:int; topic_id:int

class QuizCreate(BaseModel):
    topic_id:int; title:str; generated_by:str="teacher"; questions:list[dict]
class QuizOut(QuizCreate):
    model_config=ConfigDict(from_attributes=True)
    id:int
class GenerateQuizRequest(BaseModel):
    topic_id:int; count:int=Field(default=5,ge=1,le=20)
class SubmitQuizRequest(BaseModel): answers:list[int]
class AttemptOut(BaseModel):
    id:int; quiz_id:int; score:int; correct:int; total:int; completed_at:datetime

class DoubtSessionCreate(BaseModel): topic_id:int|None=None; title:str="New doubt"
class DoubtMessageCreate(BaseModel): content:str=Field(min_length=1,max_length=4000)
class DoubtMessageOut(BaseModel):
    model_config=ConfigDict(from_attributes=True)
    id:int; session_id:int; role:str; content:str; created_at:datetime

class StudyPlanCreate(BaseModel):
    topic_id:int; planned_date:date; notes:str=""
class StudyPlanOut(StudyPlanCreate):
    model_config=ConfigDict(from_attributes=True)
    id:int; user_id:int; status:str
