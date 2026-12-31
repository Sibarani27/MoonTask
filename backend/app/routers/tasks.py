from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from ..auth import get_current_user, get_db
from ..models import Task, User
from ..schemas import StatusInput, TaskInput, TaskOut

router = APIRouter(
    prefix="/tasks", tags=["tasks"], dependencies=[Depends(get_current_user)]
)

def find_task(task_id: int, db=Depends(get_db)) -> Task:
    task = db.get(Task, task_id)
    if not task:
        raise HTTPException(404, "Task tidak ditemukan")
    return task

def check_assignee(db, assignee_id: int | None):
    if assignee_id is not None and not db.get(User, assignee_id):
        raise HTTPException(400, "Assignee tidak ditemukan")

@router.get("", response_model=list[TaskOut])
def list_tasks(db=Depends(get_db)):
    return db.scalars(select(Task).order_by(Task.deadline, Task.id)).all()

@router.get("/{task_id}", response_model=TaskOut)
def get_task(task=Depends(find_task)):
    return task

@router.post("", response_model=TaskOut, status_code=201)
def create_task(data: TaskInput, db=Depends(get_db)):
    check_assignee(db, data.assignee_id)
    task = Task(**data.model_dump())
    db.add(task)
    db.commit()
    return task

@router.put("/{task_id}", response_model=TaskOut)
def update_task(data: TaskInput, task=Depends(find_task), db=Depends(get_db)):
    check_assignee(db, data.assignee_id)
    for key, value in data.model_dump().items():
        setattr(task, key, value)
    db.commit()
    return task

@router.patch("/{task_id}/status", response_model=TaskOut)
def update_status(data: StatusInput, task=Depends(find_task), db=Depends(get_db)):
    task.status = data.status
    db.commit()
    return task

@router.delete("/{task_id}", status_code=204)
def delete_task(task=Depends(find_task), db=Depends(get_db)):
    db.delete(task)
    db.commit()