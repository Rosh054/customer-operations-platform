from sqlalchemy.orm import Session

from app.models.activity_log import ActivityLog


def log_activity(
    db: Session,
    action: str,
    entity_type: str,
    entity_id: int | None = None,
    description: str | None = None,
    user_id: int | None = None,
) -> ActivityLog:
    log = ActivityLog(
        action=action,
        entity_type=entity_type,
        entity_id=entity_id,
        description=description,
        user_id=user_id,
    )
    db.add(log)
    db.flush()
    return log
