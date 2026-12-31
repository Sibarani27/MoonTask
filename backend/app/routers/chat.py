import logging
import os
from datetime import date

from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException
from google import genai
from google.genai import types
from pydantic import BaseModel, Field
from sqlalchemy import select

from ..auth import get_current_user, get_db
from ..models import Task

load_dotenv()
MODEL = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")

router = APIRouter(prefix="/chat", tags=["chat"], dependencies=[Depends(get_current_user)])


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=500)


@router.post("")
def chat(data: ChatRequest, db=Depends(get_db)):
    if not os.getenv("GEMINI_API_KEY"):
        raise HTTPException(503, "GEMINI_API_KEY belum diatur di backend/.env")

    def get_tasks(status: str = "", deadline: str = "", title: str = "") -> dict:
        """Mengambil data task dari database.

        Args:
            status: "todo", "in_progress", "done", "not_done" (belum selesai), atau kosong.
            deadline: tanggal YYYY-MM-DD, atau kosong.
            title: sebagian judul task, atau kosong.
        """
        query = select(Task).order_by(Task.deadline)
        tasks = db.scalars(query).all()
        result = [
            {
                "title": t.title,
                "status": t.status.value,
                "deadline": t.deadline.isoformat(),
                "assignee": t.assignee.name if t.assignee else None,
            }
            for t in tasks
            if (not status
                or (status == "not_done" and t.status.value != "done")
                or t.status.value == status)
            and (not deadline or t.deadline.isoformat() == deadline)
            and title.lower() in t.title.lower()
        ]
        return {"count": len(result), "tasks": result}

    instruction = (
        "Kamu asisten aplikasi MoonTask. Jawab dalam Bahasa Indonesia, singkat, teks biasa tanpa markdown. "
        "Selalu panggil get_tasks untuk data task dan jangan mengarang. "
        f"Hari ini {date.today().isoformat()}. Tolak dengan sopan pertanyaan di luar data task."
    )
    try:
        client = genai.Client()
        response = client.models.generate_content(
            model=MODEL,
            contents=data.message,
            config=types.GenerateContentConfig(system_instruction=instruction, tools=[get_tasks]),
        )
    except Exception:
        logging.exception("Gagal memanggil Gemini")
        raise HTTPException(502, "Chatbot sedang tidak bisa dihubungi, coba lagi nanti")
    return {"reply": response.text or "Maaf, saya belum bisa menjawab itu."}