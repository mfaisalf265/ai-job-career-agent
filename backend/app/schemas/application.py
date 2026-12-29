from datetime import datetime
from enum import Enum

from pydantic import BaseModel, ConfigDict, Field


class Status(str, Enum):
    saved = "Saved"
    applied = "Applied"
    interview = "Interview"
    rejected = "Rejected"
    selected = "Selected"


class ApplicationCreate(BaseModel):
    title: str = Field(min_length=1)
    company: str = Field(min_length=1)
    apply_link: str = ""
    notes: str = ""
    status: Status = Status.saved


class ApplicationUpdate(BaseModel):
    status: Status
    notes: str | None = None


class ApplicationOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    company: str
    apply_link: str
    notes: str
    status: Status
    created_at: datetime
    updated_at: datetime