from datetime import date, datetime

from pydantic import BaseModel, Field

from app.models.task import TaskStatus


class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    description: str | None = None
    status: TaskStatus = TaskStatus.PENDING
    due_date: date | None = None
    assigned_to: int | None = None
    related_customer_id: int | None = None
    related_lead_id: int | None = None


class TaskUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    status: TaskStatus | None = None
    due_date: date | None = None
    assigned_to: int | None = None
    related_customer_id: int | None = None
    related_lead_id: int | None = None


class TaskResponse(BaseModel):
    id: int
    title: str
    description: str | None
    status: TaskStatus
    due_date: date | None
    assigned_to: int | None
    related_customer_id: int | None
    related_lead_id: int | None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
