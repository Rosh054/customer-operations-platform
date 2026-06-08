from sqlalchemy.orm import Session

from app.models.customer import Customer, CustomerStatus
from app.models.lead import Lead, LeadStage
from app.schemas.lead import LeadCreate, LeadUpdate
from app.services.activity_service import log_activity


def get_leads(
    db: Session,
    stage: str | None = None,
    assigned_to: int | None = None,
    skip: int = 0,
    limit: int = 100,
) -> list[Lead]:
    query = db.query(Lead)
    if stage:
        query = query.filter(Lead.stage == stage)
    if assigned_to:
        query = query.filter(Lead.assigned_to == assigned_to)
    return query.order_by(Lead.created_at.desc()).offset(skip).limit(limit).all()


def get_lead(db: Session, lead_id: int) -> Lead | None:
    return db.query(Lead).filter(Lead.id == lead_id).first()


def create_lead(db: Session, data: LeadCreate, user_id: int | None = None) -> Lead:
    lead = Lead(**data.model_dump())
    db.add(lead)
    db.flush()
    log_activity(
        db,
        action="lead_created",
        entity_type="lead",
        entity_id=lead.id,
        description=f"Lead '{lead.name}' created",
        user_id=user_id,
    )
    db.commit()
    db.refresh(lead)
    return lead


def update_lead(
    db: Session, lead_id: int, data: LeadUpdate, user_id: int | None = None
) -> Lead | None:
    lead = get_lead(db, lead_id)
    if not lead:
        return None
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(lead, field, value)
    db.commit()
    db.refresh(lead)
    return lead


def convert_lead_to_customer(db: Session, lead_id: int, user_id: int | None = None) -> Customer | None:
    lead = get_lead(db, lead_id)
    if not lead or lead.stage == LeadStage.CONVERTED:
        return None

    customer = Customer(
        name=lead.name,
        email=lead.email,
        phone=lead.phone,
        status=CustomerStatus.ACTIVE,
        assigned_to=lead.assigned_to,
    )
    db.add(customer)
    lead.stage = LeadStage.CONVERTED
    db.flush()
    log_activity(
        db,
        action="lead_converted",
        entity_type="lead",
        entity_id=lead.id,
        description=f"Lead '{lead.name}' converted to customer #{customer.id}",
        user_id=user_id,
    )
    db.commit()
    db.refresh(customer)
    return customer
