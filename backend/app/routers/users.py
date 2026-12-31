from fastapi import APIRouter, Depends
from sqlalchemy import select
from ..auth import get_current_user, get_db
from ..models import User
from ..schemas import UserOut

router = APIRouter(
    prefix="/users", tags=["users"], dependencies=[Depends(get_current_user)]
)

@router.get("", response_model=list[UserOut])
def list_users(db=Depends(get_db)):
    return db.scalars(select(User).order_by(User.name)).all()