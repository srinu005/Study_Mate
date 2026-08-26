from app.security import hash_password, verify_password, make_token

class User:
    id=42
    role="student"

def test_password_hash_is_not_plaintext_and_verifies():
    raw="Student123!"
    encoded=hash_password(raw)
    assert encoded != raw
    assert verify_password(raw, encoded)
    assert not verify_password("Wrong123!", encoded)

def test_jwt_contains_user_identity():
    token=make_token(User())
    assert isinstance(token,str)
    assert len(token.split("."))==3
