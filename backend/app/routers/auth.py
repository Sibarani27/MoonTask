import bcrypt
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from ..auth import create_token, get_db
from ..models import User
from ..schemas import LoginRequest

router = APIRouter(prefix="/auth", tags=["auth"])

@router.post("/login")
def login(data: LoginRequest, db=Depends(get_db)):
    user = db.scalar(select(User).where(User.username == data.username))
    if not user or not bcrypt.checkpw(data.password.encode(), user.password_hash.encode()):
        raise HTTPException(401, "Username atau password salah")
    return {"access_token": create_token(user.id), "token_type": "bearer"}