# Architecture

## System Overview

```mermaid
graph LR
    subgraph "Docker Compose"
        FE[Frontend :5173]
        BE[Backend :8000]
        PG[(PostgreSQL :5432)]
    end

    User[Internal User] --> FE
    FE -->|HTTP REST + JWT| BE
    BE -->|SQLAlchemy ORM| PG
```

## Frontend / Backend / Database Flow

```mermaid
sequenceDiagram
    participant U as User Browser
    participant F as React Frontend
    participant A as FastAPI Backend
    participant D as PostgreSQL

    U->>F: Navigate to page
    F->>A: GET /api/customers (Bearer token)
    A->>A: Validate JWT
    A->>D: SELECT customers WHERE ...
    D-->>A: Result rows
    A-->>F: JSON response
    F-->>U: Render data table
```

## Authentication Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as FastAPI
    participant D as PostgreSQL

    U->>F: Enter email + password
    F->>A: POST /api/auth/login
    A->>D: Lookup user by email
    A->>A: Verify bcrypt hash
    A->>A: Generate JWT (sub, role, exp)
    A-->>F: { access_token, user }
    F->>F: Store token in localStorage
    F->>A: Subsequent requests with Authorization header
    A->>A: Decode JWT, load user, check role
```

### Role-Based Access

| Role | Permissions |
|------|------------|
| ADMIN | Full access including customer deletion |
| MANAGER | Full access including customer deletion |
| STAFF | Create/read/update customers, leads, tasks, requests |

## Reporting Flow

```mermaid
sequenceDiagram
    participant F as Frontend
    participant A as FastAPI
    participant S as ReportService
    participant D as PostgreSQL

    F->>A: GET /api/reports
    A->>S: get_reports()
    S->>D: GROUP BY region (customers)
    S->>D: GROUP BY stage (leads)
    S->>D: GROUP BY status (tasks, requests)
    S->>D: EXTRACT month/year aggregation
    S-->>A: Aggregated JSON
    A-->>F: ReportsResponse
    F->>F: Render charts (Recharts) + tables
```

## Activity Logging

Key business events are logged to the `activity_logs` table:

- `customer_created` — new customer record
- `lead_converted` — lead promoted to customer
- `task_completed` — task marked complete
- `service_request_updated` — request status changed

Recent activity is surfaced on the dashboard via `GET /api/reports/dashboard`.

## Project Structure

```
customer-operations-platform/
├── backend/
│   ├── app/
│   │   ├── api/          # FastAPI route handlers
│   │   ├── auth/         # JWT + password + dependencies
│   │   ├── models/       # SQLAlchemy ORM models
│   │   ├── schemas/      # Pydantic request/response models
│   │   ├── services/     # Business logic layer
│   │   └── seed/         # Sample data loader
│   └── tests/            # Pytest suite
├── frontend/
│   └── src/
│       ├── api/          # HTTP client modules
│       ├── components/   # Reusable UI components
│       └── pages/        # Route-level page components
└── docs/                 # Project documentation
```

## Deployment Note

This project is designed for **local Docker Compose development only**. No cloud deployment configuration is included. To run in production you would need to add HTTPS, secure JWT secrets, environment-specific configs, and a proper deployment pipeline — all outside the scope of this portfolio project.
