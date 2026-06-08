import enum
from datetime import datetime

from sqlalchemy import DateTime, Enum, ForeignKey, Index, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class ServiceRequestStatus(str, enum.Enum):
    OPEN = "OPEN"
    IN_PROGRESS = "IN_PROGRESS"
    RESOLVED = "RESOLVED"
    CLOSED = "CLOSED"


class ServiceRequest(Base):
    __tablename__ = "service_requests"

    id: Mapped[int] = mapped_column(primary_key=True, autoincrement=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text)
    status: Mapped[ServiceRequestStatus] = mapped_column(
        Enum(ServiceRequestStatus), nullable=False, default=ServiceRequestStatus.OPEN
    )
    customer_id: Mapped[int | None] = mapped_column(ForeignKey("customers.id"))
    assigned_to: Mapped[int | None] = mapped_column(ForeignKey("users.id"))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    notes: Mapped[list["Note"]] = relationship(
        "Note", back_populates="service_request", cascade="all, delete-orphan"
    )

    __table_args__ = (
        Index("ix_service_requests_status", "status"),
        Index("ix_service_requests_assigned_to", "assigned_to"),
        Index("ix_service_requests_created_at", "created_at"),
    )


from app.models.note import Note  # noqa: E402
