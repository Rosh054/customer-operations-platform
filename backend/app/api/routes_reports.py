from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.database import get_db
from app.models.user import User
from app.schemas.report import DashboardResponse, ReportsResponse
from app.services import report_service

router = APIRouter(prefix="/reports", tags=["Reports"])


@router.get("/dashboard", response_model=DashboardResponse)
def get_dashboard(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    return report_service.get_dashboard(db)


@router.get("", response_model=ReportsResponse)
def get_reports(
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    return report_service.get_reports(db)
