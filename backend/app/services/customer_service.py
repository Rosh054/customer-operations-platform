from sqlalchemy.orm import Session

from app.models.customer import Customer
from app.models.note import Note
from app.schemas.customer import CustomerCreate, CustomerUpdate, NoteCreate
from app.services.activity_service import log_activity


def get_customers(
    db: Session,
    search: str | None = None,
    status: str | None = None,
    region: str | None = None,
    skip: int = 0,
    limit: int = 100,
) -> list[Customer]:
    query = db.query(Customer).filter(Customer.is_deleted == False)
    if search:
        pattern = f"%{search}%"
        query = query.filter(
            (Customer.name.ilike(pattern))
            | (Customer.email.ilike(pattern))
            | (Customer.phone.ilike(pattern))
        )
    if status:
        query = query.filter(Customer.status == status)
    if region:
        query = query.filter(Customer.region == region)
    return query.order_by(Customer.created_at.desc()).offset(skip).limit(limit).all()


def get_customer(db: Session, customer_id: int) -> Customer | None:
    return (
        db.query(Customer)
        .filter(Customer.id == customer_id, Customer.is_deleted == False)
        .first()
    )


def create_customer(db: Session, data: CustomerCreate, user_id: int | None = None) -> Customer:
    customer = Customer(**data.model_dump())
    db.add(customer)
    db.flush()
    log_activity(
        db,
        action="customer_created",
        entity_type="customer",
        entity_id=customer.id,
        description=f"Customer '{customer.name}' created",
        user_id=user_id,
    )
    db.commit()
    db.refresh(customer)
    return customer


def update_customer(
    db: Session, customer_id: int, data: CustomerUpdate, user_id: int | None = None
) -> Customer | None:
    customer = get_customer(db, customer_id)
    if not customer:
        return None
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(customer, field, value)
    log_activity(
        db,
        action="customer_updated",
        entity_type="customer",
        entity_id=customer.id,
        description=f"Customer '{customer.name}' updated",
        user_id=user_id,
    )
    db.commit()
    db.refresh(customer)
    return customer


def delete_customer(db: Session, customer_id: int, user_id: int | None = None) -> bool:
    customer = get_customer(db, customer_id)
    if not customer:
        return False
    customer.is_deleted = True
    log_activity(
        db,
        action="customer_deleted",
        entity_type="customer",
        entity_id=customer.id,
        description=f"Customer '{customer.name}' soft-deleted",
        user_id=user_id,
    )
    db.commit()
    return True


def add_note(
    db: Session, customer_id: int, data: NoteCreate, user_id: int | None = None
) -> Note | None:
    customer = get_customer(db, customer_id)
    if not customer:
        return None
    note = Note(content=data.content, customer_id=customer_id, created_by=user_id)
    db.add(note)
    db.commit()
    db.refresh(note)
    return note
