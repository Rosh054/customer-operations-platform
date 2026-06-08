from sqlalchemy import extract, func
from sqlalchemy.orm import Session

from app.models.activity_log import ActivityLog
from app.models.customer import Customer
from app.models.lead import Lead, LeadStage
from app.models.service_request import ServiceRequest, ServiceRequestStatus
from app.models.task import Task, TaskStatus
from app.schemas.report import (
    CountByLabel,
    DashboardResponse,
    DashboardStats,
    MonthlyActivity,
    ReportsResponse,
)


def get_dashboard(db: Session) -> DashboardResponse:
    total_customers = db.query(func.count(Customer.id)).filter(Customer.is_deleted == False).scalar() or 0
    active_leads = (
        db.query(func.count(Lead.id))
        .filter(Lead.stage.notin_([LeadStage.CONVERTED, LeadStage.LOST]))
        .scalar()
        or 0
    )
    open_service_requests = (
        db.query(func.count(ServiceRequest.id))
        .filter(ServiceRequest.status.in_([ServiceRequestStatus.OPEN, ServiceRequestStatus.IN_PROGRESS]))
        .scalar()
        or 0
    )
    pending_tasks = (
        db.query(func.count(Task.id))
        .filter(Task.status.in_([TaskStatus.PENDING, TaskStatus.IN_PROGRESS]))
        .scalar()
        or 0
    )

    monthly_activity = _get_monthly_activity(db)
    recent = (
        db.query(ActivityLog)
        .order_by(ActivityLog.created_at.desc())
        .limit(10)
        .all()
    )

    return DashboardResponse(
        stats=DashboardStats(
            total_customers=total_customers,
            active_leads=active_leads,
            open_service_requests=open_service_requests,
            pending_tasks=pending_tasks,
        ),
        monthly_activity=monthly_activity,
        recent_activity=[
            {
                "id": a.id,
                "action": a.action,
                "entity_type": a.entity_type,
                "entity_id": a.entity_id,
                "description": a.description,
                "user_id": a.user_id,
                "created_at": a.created_at.isoformat(),
            }
            for a in recent
        ],
    )


def get_reports(db: Session) -> ReportsResponse:
    customers_by_region = (
        db.query(Customer.region.label("label"), func.count(Customer.id).label("count"))
        .filter(Customer.is_deleted == False, Customer.region.isnot(None))
        .group_by(Customer.region)
        .all()
    )
    leads_by_stage = (
        db.query(Lead.stage.label("label"), func.count(Lead.id).label("count"))
        .group_by(Lead.stage)
        .all()
    )
    tasks_by_status = (
        db.query(Task.status.label("label"), func.count(Task.id).label("count"))
        .group_by(Task.status)
        .all()
    )
    service_requests_by_status = (
        db.query(ServiceRequest.status.label("label"), func.count(ServiceRequest.id).label("count"))
        .group_by(ServiceRequest.status)
        .all()
    )

    return ReportsResponse(
        customers_by_region=[
            CountByLabel(label=str(r.label), count=r.count) for r in customers_by_region
        ],
        leads_by_stage=[CountByLabel(label=str(r.label), count=r.count) for r in leads_by_stage],
        tasks_by_status=[CountByLabel(label=str(r.label), count=r.count) for r in tasks_by_status],
        service_requests_by_status=[
            CountByLabel(label=str(r.label), count=r.count) for r in service_requests_by_status
        ],
        monthly_activity=_get_monthly_activity(db),
    )


def _get_monthly_activity(db: Session, months: int = 6) -> list[MonthlyActivity]:
    results = []
    for entity, label in [
        (Customer, "customers"),
        (Lead, "leads"),
        (Task, "tasks"),
        (ServiceRequest, "service_requests"),
    ]:
        query = db.query(
            extract("year", entity.created_at).label("year"),
            extract("month", entity.created_at).label("month"),
            func.count(entity.id).label("count"),
        )
        if entity == Customer:
            query = query.filter(Customer.is_deleted == False)
        rows = query.group_by("year", "month").order_by("year", "month").all()
        for row in rows:
            month_key = f"{int(row.year)}-{int(row.month):02d}"
            existing = next((r for r in results if r.month == month_key), None)
            if not existing:
                existing = MonthlyActivity(
                    month=month_key, customers=0, leads=0, tasks=0, service_requests=0
                )
                results.append(existing)
            setattr(existing, label, row.count)

    results.sort(key=lambda x: x.month, reverse=True)
    return results[:months]
