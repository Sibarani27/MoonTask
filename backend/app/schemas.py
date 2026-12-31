from pydantic import BaseModel, ConfigDict

class LoginRequest(BaseModel):
    username: str
    password: str

class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    username: str

from datetime import date, datetime
from typing import Annotated
from pydantic import StringConstraints
from .models import TaskStatus

Title = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]

class TaskInput(BaseModel):
    title: Title
    description: str = ""
    status: TaskStatus = TaskStatus.TODO
    deadline: date
    assignee_id: int | None = None

class StatusInput(BaseModel):
    status: TaskStatus

class TaskOut(TaskInput):
    model_config = ConfigDict(from_attributes=True)
    id: int
    assignee: UserOut | None
    created_at: datetime
    updated_at: datetime