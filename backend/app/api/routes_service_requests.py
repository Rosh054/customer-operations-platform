from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database import get_db
from app.models.note import Note
from app.models.service_request import ServiceRequest
from app.models.user import User
from app.schemas.customer import NoteCreate, NoteResponse
from app.schemas.service_request import (
    ServiceRequestCreate,
    ServiceRequestDetailResponse,
    ServiceRequestResponse,
    ServiceRequestUpdate,
)
from app.services.activity_service import log_activity

router = APIRouter(prefix="/service-requests", tags=["Service Requests"])


@router.get("", response_model=list[ServiceRequestResponse])
def list_service_requests(
    status: str | None = Query(None),
    assigned_to: int | None = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    query = db.query(ServiceRequest)
    if status:
        query = query.filter(ServiceRequest.status == status)
    if assigned_to:
        query = query.filter(ServiceRequest.assigned_to == assigned_to)
    return query.order_by(ServiceRequest.created_at.desc()).offset(skip).limit(limit).all()


@router.get("/{request_id}", response_model=ServiceRequestDetailResponse)
def get_service_request(
    request_id: int,
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    sr = db.query(ServiceRequest).filter(ServiceRequest.id == request_id).first()
    if not sr:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Service request not found")
    return sr


@router.post("", response_model=ServiceRequestResponse, status_code=status.HTTP_201_CREATED)
def create_service_request(
    data: ServiceRequestCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    sr = ServiceRequest(**data.model_dump())
    db.add(sr)
    db.commit()
    db.refresh(sr)
    return sr


@router.put("/{request_id}", response_model=ServiceRequestResponse)
def update_service_request(
    request_id: int,
    data: ServiceRequestUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    sr = db.query(ServiceRequest).filter(ServiceRequest.id == request_id).first()
    if not sr:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Service request not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(sr, field, value)
    log_activity(
        db,
        action="service_request_updated",
        entity_type="service_request",
        entity_id=sr.id,
        description=f"Service request '{sr.title}' updated to {sr.status.value}",
        user_id=current_user.id,
    )
    db.commit()
    db.refresh(sr)
    return sr


@router.post("/{request_id}/notes", response_model=NoteResponse, status_code=status.HTTP_201_CREATED)
def add_service_request_note(
    request_id: int,
    data: NoteCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    sr = db.query(ServiceRequest).filter(ServiceRequest.id == request_id).first()
    if not sr:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Service request not found")
    note = Note(content=data.content, service_request_id=request_id, created_by=current_user.id)
    db.add(note)
    db.commit()
    db.refresh(note)
    return note
