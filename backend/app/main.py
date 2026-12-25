from contextlib import asynccontextmanager
from fastapi import Depends, FastAPI, HTTPException, Response, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select, text
from sqlalchemy.orm import Session

from app.ai import summarize_text
from app.config import settings
from app.database import Base, engine, get_db
from app.models import Note
from app.schemas import (
    NoteCreate,
    NoteResponse,
    NoteUpdate,
    SummarizeRequest,
    SummarizeResponse,
)
import logging
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(title="Penny API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
@app.get("/api/health")
def health_check(db: Session = Depends(get_db)):
    try:
        db.execute(text("SELECT 1"))
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Database unavailable",
        ) from exc
    return {"status": "ok", "database": "connected"}


@app.get("/api/notes", response_model=list[NoteResponse])
def list_notes(db: Session = Depends(get_db)):
    stmt = select(Note).order_by(Note.updated_at.desc())
    return list(db.scalars(stmt).all())


@app.post("/api/notes", response_model=NoteResponse, status_code=status.HTTP_201_CREATED)
def create_note(payload: NoteCreate, db: Session = Depends(get_db)):
    title = payload.title.strip() or "Untitled note"
    note_data = {"title": title, "content": payload.content}
    if payload.id:
        note_data["id"] = payload.id

    note = Note(**note_data)
    db.add(note)
    db.commit()
    db.refresh(note)
    return note


@app.put("/api/notes/{note_id}", response_model=NoteResponse)
def update_note(note_id: str, payload: NoteUpdate, db: Session = Depends(get_db)):
    note = db.get(Note, note_id)
    if not note:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Note not found")

    if payload.title is not None:
        note.title = payload.title.strip() or "Untitled note"
    if payload.content is not None:
        note.content = payload.content

    db.commit()
    db.refresh(note)
    return note


@app.delete("/api/notes/{note_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_note(note_id: str, db: Session = Depends(get_db)):
    note = db.get(Note, note_id)
    if not note:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Note not found")

    db.delete(note)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@app.post("/api/ai/summarize", response_model=SummarizeResponse)
def summarize_note(payload: SummarizeRequest):
    try:
        summary, tokens_used = summarize_text(payload.content)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)
        ) from exc
    except Exception as exc:
        logger.exception("Gemini summarize call failed")
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="LLM request failed",
        ) from exc

    return SummarizeResponse(
        summary=summary,
        model=settings.gemini_model,
        tokens_used=tokens_used,
    )
