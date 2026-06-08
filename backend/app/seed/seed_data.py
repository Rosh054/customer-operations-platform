"""Seed the database with fake sample data for local development."""

import random
from datetime import date, datetime, timedelta, timezone

from app.auth.password import hash_password
from app.database import Base, SessionLocal, engine
from app.models import (
    ActivityLog,
    Customer,
    CustomerStatus,
    Lead,
    LeadPriority,
    LeadStage,
    Note,
    ServiceRequest,
    ServiceRequestStatus,
    Task,
    TaskStatus,
    User,
    UserRole,
)

FIRST_NAMES = [
    "Alex", "Jordan", "Taylor", "Morgan", "Casey", "Riley", "Quinn", "Avery",
    "Blake", "Cameron", "Dakota", "Emery", "Finley", "Harper", "Jamie",
]
LAST_NAMES = [
    "Chen", "Patel", "Williams", "Garcia", "Kim", "Nguyen", "Brown", "Davis",
    "Martinez", "Anderson", "Thomas", "Jackson", "White", "Harris", "Clark",
]
REGIONS = ["North", "South", "East", "West", "Central"]
CITIES = {
    "North": ["Portland", "Seattle", "Denver"],
    "South": ["Austin", "Atlanta", "Miami"],
    "East": ["Boston", "New York", "Philadelphia"],
    "West": ["Los Angeles", "San Francisco", "Phoenix"],
    "Central": ["Chicago", "Dallas", "Minneapolis"],
}
SOURCES = ["Website", "Referral", "Trade Show", "Cold Call", "Partner", "Social Media"]
TASK_TITLES = [
    "Follow up on inquiry",
    "Send proposal",
    "Schedule demo",
    "Review contract",
    "Prepare onboarding docs",
    "Quarterly check-in",
    "Update contact info",
    "Resolve billing issue",
]
SR_TITLES = [
    "Account access issue",
    "Billing discrepancy",
    "Feature request",
    "Integration support",
    "Data export request",
    "Training session",
    "Upgrade inquiry",
    "Service outage report",
]


def _random_date(days_ago_max: int = 180) -> datetime:
    days = random.randint(0, days_ago_max)
    return datetime.now(timezone.utc) - timedelta(days=days)


def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        if db.query(User).count() > 0:
            print("Database already seeded. Skipping.")
            return

        users = [
            User(
                email="admin@cop-demo.com",
                full_name="Admin User",
                hashed_password=hash_password("admin123"),
                role=UserRole.ADMIN,
            ),
            User(
                email="manager@cop-demo.com",
                full_name="Manager User",
                hashed_password=hash_password("manager123"),
                role=UserRole.MANAGER,
            ),
            User(
                email="staff@cop-demo.com",
                full_name="Staff User",
                hashed_password=hash_password("staff123"),
                role=UserRole.STAFF,
            ),
        ]
        db.add_all(users)
        db.flush()

        customers = []
        for i in range(50):
            region = random.choice(REGIONS)
            first = random.choice(FIRST_NAMES)
            last = random.choice(LAST_NAMES)
            name = f"{first} {last}"
            customers.append(
                Customer(
                    name=name,
                    email=f"{first.lower()}.{last.lower()}{i}@example.com",
                    phone=f"555-{random.randint(100,999):03d}-{random.randint(1000,9999):04d}",
                    city=random.choice(CITIES[region]),
                    region=region,
                    status=random.choice(list(CustomerStatus)),
                    assigned_to=random.choice(users).id,
                    created_at=_random_date(),
                )
            )
        db.add_all(customers)
        db.flush()

        stages = list(LeadStage)
        leads = []
        for i in range(25):
            first = random.choice(FIRST_NAMES)
            last = random.choice(LAST_NAMES)
            leads.append(
                Lead(
                    name=f"{first} {last}",
                    email=f"lead.{first.lower()}{i}@prospect.com",
                    phone=f"555-{random.randint(100,999):03d}-{random.randint(1000,9999):04d}",
                    source=random.choice(SOURCES),
                    stage=random.choice(stages),
                    priority=random.choice(list(LeadPriority)),
                    assigned_to=random.choice(users).id,
                    created_at=_random_date(),
                )
            )
        db.add_all(leads)
        db.flush()

        tasks = []
        for i in range(40):
            tasks.append(
                Task(
                    title=random.choice(TASK_TITLES),
                    description=f"Task description for item #{i + 1}",
                    status=random.choice(list(TaskStatus)),
                    due_date=date.today() + timedelta(days=random.randint(-30, 60)),
                    assigned_to=random.choice(users).id,
                    related_customer_id=random.choice(customers).id if random.random() > 0.3 else None,
                    related_lead_id=random.choice(leads).id if random.random() > 0.5 else None,
                    created_at=_random_date(),
                )
            )
        db.add_all(tasks)
        db.flush()

        service_requests = []
        for i in range(30):
            service_requests.append(
                ServiceRequest(
                    title=random.choice(SR_TITLES),
                    description=f"Service request details for item #{i + 1}",
                    status=random.choice(list(ServiceRequestStatus)),
                    customer_id=random.choice(customers).id,
                    assigned_to=random.choice(users).id,
                    created_at=_random_date(),
                )
            )
        db.add_all(service_requests)
        db.flush()

        notes = []
        for customer in random.sample(customers, 20):
            for _ in range(random.randint(1, 3)):
                notes.append(
                    Note(
                        content=f"Note about {customer.name}: discussed requirements and next steps.",
                        customer_id=customer.id,
                        created_by=random.choice(users).id,
                        created_at=_random_date(90),
                    )
                )
        for sr in random.sample(service_requests, 15):
            notes.append(
                Note(
                    content=f"Update on '{sr.title}': progress noted and customer informed.",
                    service_request_id=sr.id,
                    created_by=random.choice(users).id,
                    created_at=_random_date(60),
                )
            )
        db.add_all(notes)

        activities = [
            ActivityLog(
                action="customer_created",
                entity_type="customer",
                entity_id=c.id,
                description=f"Customer '{c.name}' created",
                user_id=random.choice(users).id,
                created_at=c.created_at,
            )
            for c in random.sample(customers, 15)
        ]
        for lead in [l for l in leads if l.stage == LeadStage.CONVERTED]:
            activities.append(
                ActivityLog(
                    action="lead_converted",
                    entity_type="lead",
                    entity_id=lead.id,
                    description=f"Lead '{lead.name}' converted to customer",
                    user_id=random.choice(users).id,
                    created_at=_random_date(60),
                )
            )
        for task in [t for t in tasks if t.status == TaskStatus.COMPLETED]:
            activities.append(
                ActivityLog(
                    action="task_completed",
                    entity_type="task",
                    entity_id=task.id,
                    description=f"Task '{task.title}' completed",
                    user_id=random.choice(users).id,
                    created_at=_random_date(30),
                )
            )
        for sr in random.sample(service_requests, 10):
            activities.append(
                ActivityLog(
                    action="service_request_updated",
                    entity_type="service_request",
                    entity_id=sr.id,
                    description=f"Service request '{sr.title}' updated to {sr.status.value}",
                    user_id=random.choice(users).id,
                    created_at=_random_date(45),
                )
            )
        db.add_all(activities)

        db.commit()
        print("Seed complete:")
        print(f"  Users: {len(users)}")
        print(f"  Customers: {len(customers)}")
        print(f"  Leads: {len(leads)}")
        print(f"  Tasks: {len(tasks)}")
        print(f"  Service Requests: {len(service_requests)}")
        print(f"  Notes: {len(notes)}")
        print(f"  Activity Logs: {len(activities)}")
    except Exception as e:
        db.rollback()
        raise e
    finally:
        db.close()


if __name__ == "__main__":
    seed()
