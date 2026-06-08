from datetime import datetime

from pydantic import BaseModel, EmailStr, Field

from app.models.customer import CustomerStatus


class CustomerCreate(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    email: EmailStr
    phone: str | None = None
    city: str | None = None
    region: str | None = None
    status: CustomerStatus = CustomerStatus.ACTIVE
    assigned_to: int | None = None


class CustomerUpdate(BaseModel):
    name: str | None = None
    email: EmailStr | None = None
    phone: str | None = None
    city: str | None = None
    region: str | None = None
    status: CustomerStatus | None = None
    assigned_to: int | None = None


class NoteCreate(BaseModel):
    content: str = Field(min_length=1)


class NoteResponse(BaseModel):
    id: int
    content: str
    created_by: int | None
    created_at: datetime

    model_config = {"from_attributes": True}


class CustomerResponse(BaseModel):
    id: int
    name: str
    email: str
    phone: str | None
    city: str | None
    region: str | None
    status: CustomerStatus
    assigned_to: int | None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class CustomerDetailResponse(CustomerResponse):
    notes: list[NoteResponse] = []
