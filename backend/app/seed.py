from datetime import date, timedelta
import bcrypt
from sqlalchemy import select
from .database import Base, SessionLocal, engine
from .models import Task, TaskStatus, User

Base.metadata.create_all(engine)

with SessionLocal() as db:
    # 1. User awal
    for name, username in [("Andi", "andi"), ("Budi", "budi"), ("Citra", "citra")]:
        if not db.scalar(select(User).where(User.username == username)):
            hashed = bcrypt.hashpw(b"password123", bcrypt.gensalt()).decode()
            db.add(User(name=name, username=username, password_hash=hashed))
    db.commit()

    # 2. Contoh task, hanya kalau tabel task masih kosong
    if not db.scalar(select(Task)):
        today = date.today()
        users = {u.username: u for u in db.scalars(select(User))}
        samples = [
            ("Rancang ERD", TaskStatus.DONE, -2, "andi"),
            ("Buat endpoint CRUD", TaskStatus.IN_PROGRESS, 0, "budi"),
            ("Tulis README", TaskStatus.TODO, 3, "citra"),
        ]
        for title, status, days, username in samples:
            db.add(Task(title=title, status=status,
                        deadline=today + timedelta(days=days),
                        assignee=users[username]))
        db.commit()

print("Tabel, user awal, dan contoh task siap.")