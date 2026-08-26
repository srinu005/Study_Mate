import pytest
from pydantic import ValidationError
from app.services import generate_questions, answer_doubt
from app.schemas import UserCreate, GenerateQuizRequest, DoubtMessageCreate

def test_quiz_generation_returns_requested_count_and_valid_answers():
    questions=generate_questions("Hooks & Effects", 7)
    assert len(questions)==7
    assert all(0 <= q["answer"] < len(q["options"]) for q in questions)
    assert all("question" in q and "explanation" in q for q in questions)

def test_quiz_generation_is_topic_grounded():
    questions=generate_questions("SQL Joins", 1)
    assert "SQL Joins" in questions[0]["question"]

def test_doubt_answer_contains_question_context():
    answer=answer_doubt("Why does a join need a key?", "SQL Joins")
    assert "SQL Joins" in answer
    assert "Why does a join need a key?" in answer

def test_user_schema_accepts_valid_registration():
    user=UserCreate(name="Demo Student", email="student@example.com", password="Student123!", role="student")
    assert user.role=="student"

def test_user_schema_rejects_short_password():
    with pytest.raises(ValidationError):
        UserCreate(name="Demo Student", email="student@example.com", password="short", role="student")

def test_quiz_generation_request_has_safe_bounds():
    assert GenerateQuizRequest(topic_id=1,count=20).count==20
    with pytest.raises(ValidationError):
        GenerateQuizRequest(topic_id=1,count=21)

def test_doubt_message_rejects_empty_content():
    with pytest.raises(ValidationError):
        DoubtMessageCreate(content="")
