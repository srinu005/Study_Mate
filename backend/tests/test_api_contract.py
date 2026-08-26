from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]

def read(name):
    return (ROOT/"app"/"routers"/name).read_text(encoding="utf-8")

def test_auth_contract_contains_register_and_login():
    text=read("auth.py")
    assert '@router.post("/register"' in text
    assert '@router.post("/login"' in text

def test_course_contract_contains_crud_operations():
    text=read("courses.py")
    for marker in ['@router.get("",', '@router.post("",', '@router.put("/{course_id}"', '@router.delete("/{course_id}"']:
        assert marker in text

def test_quiz_contract_contains_generation_and_submission():
    text=read("quizzes.py")
    assert '@router.post("/generate"' in text
    assert '@router.post("/{quiz_id}/submit"' in text

def test_doubt_contract_contains_session_and_message_flow():
    text=read("doubts.py")
    assert '@router.post("/sessions"' in text
    assert '@router.post("/sessions/{session_id}/messages"' in text

def test_progress_contract_contains_analytics_endpoint():
    text=read("progress.py")
    assert '@router.get("")' in text
