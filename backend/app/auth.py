import os
from datetime import datetime, timedelta, timezone
import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from .database import SessionLocal
from .models import User

# Hanya untuk lokal; di server sungguhan wajib diisi lewat environment variable
SECRET_KEY = os.getenv("SECRET_KEY", "moontask-kunci-rahasia-untuk-development-lokal")
bearer = HTTPBearer()

def get_db():
    with SessionLocal() as db:
        yield db

def create_token(user_id: int) -> str:
    expire = datetime.now(timezone.utc) + timedelta(hours=8)
    return jwt.encode({"sub": str(user_id), "exp": expire}, SECRET_KEY, algorithm="HS256")

def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer),
    db=Depends(get_db),
) -> User:
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=["HS256"])
        user = db.get(User, int(payload["sub"]))
    except jwt.InvalidTokenError:
        user = None
    if not user:
        raise HTTPException(401, "Token tidak valid atau kedaluwarsa")
    return user