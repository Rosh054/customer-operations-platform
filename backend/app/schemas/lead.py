from datetime import datetime

from pydantic import BaseModel, EmailStr, Field

from app.models.lead import LeadPriority, LeadStage


class LeadCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    email: EmailStr
    phone: str | None = None
    source: str | None = None
    stage: LeadStage = LeadStage.NEW
    priority: LeadPriority = LeadPriority.MEDIUM
    assigned_to: int | None = None


class LeadUpdate(BaseModel):
    name: str | None = None
    email: EmailStr | None = None
    phone: str | None = None
    source: str | None = None
    stage: LeadStage | None = None
    priority: LeadPriority | None = None
    assigned_to: int | None = None


class LeadResponse(BaseModel):
    id: int
    name: str
    email: str
    phone: str | None
    source: str | None
    stage: LeadStage
    priority: LeadPriority
    assigned_to: int | None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
