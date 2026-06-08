from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import (
    routes_auth,
    routes_customers,
    routes_health,
    routes_leads,
    routes_reports,
    routes_service_requests,
    routes_tasks,
)
from app.config import settings
from app.database import Base, engine
from app.models import (  # noqa: F401 — register models with SQLAlchemy
    ActivityLog,
    Customer,
    Lead,
    Note,
    ServiceRequest,
    Task,
    User,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="Customer Operations Platform API",
    description="Internal operations dashboard for customer, lead, task, and service request management.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(routes_health.router)
app.include_router(routes_auth.router, prefix="/api")
app.include_router(routes_customers.router, prefix="/api")
app.include_router(routes_leads.router, prefix="/api")
app.include_router(routes_tasks.router, prefix="/api")
app.include_router(routes_service_requests.router, prefix="/api")
app.include_router(routes_reports.router, prefix="/api")
