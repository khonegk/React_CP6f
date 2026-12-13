from datetime import date
from typing import Literal
from pydantic import BaseModel, Field, field_validator

MediaType = Literal["movie", "series"]

def _check_title(value: str) -> str:
    if len(value.strip()) < 2:
        raise ValueError("Название должно содержать минимум 2 символа")
    return value.strip()

def _check_date(value: date) -> date:
    if value > date.today():
        raise ValueError("Дата просмотра не может быть в будущем")
    return value

class EntryCreate(BaseModel):
    title: str
    media_type: MediaType
    watched_at: date
    rating: int = Field(ge=1, le=10)
    @field_validator("title")
    @classmethod
    def check_title(cls, value: str) -> str:
        return _check_title(value)
    @field_validator("watched_at")
    @classmethod
    def check_date(cls, value: date) -> date:
        return _check_date(value)

class Entry(EntryCreate):
    id: int
    internal_note: str = "Создано через API"

class EntryOut(BaseModel):
    id: int
    title: str
    media_type: MediaType
    watched_at: date
    rating: int

class EntryUpdate(BaseModel):
    title: str | None = None
    media_type: MediaType | None = None
    watched_at: date | None = None
    rating: int | None = Field(default=None, ge=1, le=10)
    @field_validator("title")
    @classmethod
    def check_title(cls, value: str | None) -> str | None:
        return None if value is None else _check_title(value)
    @field_validator("watched_at")
    @classmethod
    def check_date(cls, value: date | None) -> date | None:
        return None if value is None else _check_date(value)