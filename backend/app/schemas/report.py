from pydantic import BaseModel


class CountByLabel(BaseModel):
    label: str
    count: int


class MonthlyActivity(BaseModel):
    month: str
    customers: int
    leads: int
    tasks: int
    service_requests: int


class DashboardStats(BaseModel):
    total_customers: int
    active_leads: int
    open_service_requests: int
    pending_tasks: int


class ActivityLogResponse(BaseModel):
    id: int
    action: str
    entity_type: str
    entity_id: int | None
    description: str | None
    user_id: int | None
    created_at: str

    model_config = {"from_attributes": True}


class DashboardResponse(BaseModel):
    stats: DashboardStats
    monthly_activity: list[MonthlyActivity]
    recent_activity: list[ActivityLogResponse]


class ReportsResponse(BaseModel):
    customers_by_region: list[CountByLabel]
    leads_by_stage: list[CountByLabel]
    tasks_by_status: list[CountByLabel]
    service_requests_by_status: list[CountByLabel]
    monthly_activity: list[MonthlyActivity]
