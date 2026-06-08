from datetime import date

from sqlalchemy.orm import Session

from app.models.task import Task, TaskStatus
from app.schemas.task import TaskCreate, TaskUpdate
from app.services.activity_service import log_activity


def get_tasks(
    db: Session,
    status: str | None = None,
    assigned_to: int | None = None,
    due_before: date | None = None,
    skip: int = 0,
    limit: int = 100,
) -> list[Task]:
    query = db.query(Task)
    if status:
        query = query.filter(Task.status == status)
    if assigned_to:
        query = query.filter(Task.assigned_to == assigned_to)
    if due_before:
        query = query.filter(Task.due_date <= due_before)
    return query.order_by(Task.due_date.asc().nullslast()).offset(skip).limit(limit).all()


def get_task(db: Session, task_id: int) -> Task | None:
    return db.query(Task).filter(Task.id == task_id).first()


def create_task(db: Session, data: TaskCreate, user_id: int | None = None) -> Task:
    task = Task(**data.model_dump())
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


def update_task(
    db: Session, task_id: int, data: TaskUpdate, user_id: int | None = None
) -> Task | None:
    task = get_task(db, task_id)
    if not task:
        return None
    old_status = task.status
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(task, field, value)
    if old_status != TaskStatus.COMPLETED and task.status == TaskStatus.COMPLETED:
        log_activity(
            db,
            action="task_completed",
            entity_type="task",
            entity_id=task.id,
            description=f"Task '{task.title}' completed",
            user_id=user_id,
        )
    db.commit()
    db.refresh(task)
    return task
