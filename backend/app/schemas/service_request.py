from datetime import datetime

from pydantic import BaseModel, Field

from app.models.service_request import ServiceRequestStatus
from app.schemas.customer import NoteCreate, NoteResponse


class ServiceRequestCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    description: str | None = None
    status: ServiceRequestStatus = ServiceRequestStatus.OPEN
    customer_id: int | None = None
    assigned_to: int | None = None


class ServiceRequestUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    status: ServiceRequestStatus | None = None
    customer_id: int | None = None
    assigned_to: int | None = None


class ServiceRequestResponse(BaseModel):
    id: int
    title: str
    description: str | None
    status: ServiceRequestStatus
    customer_id: int | None
    assigned_to: int | None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class ServiceRequestDetailResponse(ServiceRequestResponse):
    notes: list[NoteResponse] = []
