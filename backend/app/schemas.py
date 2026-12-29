from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class NoteCreate(BaseModel):
    id: str | None = Field(default=None, max_length=36)
    title: str = Field(default="Untitled note", max_length=255)
    content: str = ""


class NoteUpdate(BaseModel):
    title: str | None = Field(default=None, max_length=255)
    content: str | None = None


class NoteResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    title: str
    content: str
    updated_at: datetime


class SummarizeRequest(BaseModel):
    content: str = Field(..., min_length=1, max_length=20000)


class SummarizeResponse(BaseModel):
    summary: str
    model: str
    tokens_used: int
