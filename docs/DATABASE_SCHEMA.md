# Database Schema

PostgreSQL database: `cop_db`

## Entity Relationship Diagram

```mermaid
erDiagram
    users ||--o{ customers : assigns
    users ||--o{ leads : assigns
    users ||--o{ tasks : assigns
    users ||--o{ service_requests : assigns
    users ||--o{ notes : creates
    users ||--o{ activity_logs : performs

    customers ||--o{ notes : has
    customers ||--o{ tasks : related
    customers ||--o{ service_requests : has

    leads ||--o{ tasks : related

    service_requests ||--o{ notes : has

    users {
        int id PK
        string email UK
        string full_name
        string hashed_password
        enum role
        bool is_active
        timestamp created_at
    }

    customers {
        int id PK
        string name
        string email
        string phone
        string city
        string region
        enum status
        int assigned_to FK
        bool is_deleted
        timestamp created_at
        timestamp updated_at
    }

    leads {
        int id PK
        string name
        string email
        string phone
        string source
        enum stage
        enum priority
        int assigned_to FK
        timestamp created_at
        timestamp updated_at
    }

    tasks {
        int id PK
        string title
        text description
        enum status
        date due_date
        int assigned_to FK
        int related_customer_id FK
        int related_lead_id FK
        timestamp created_at
        timestamp updated_at
    }

    service_requests {
        int id PK
        string title
        text description
        enum status
        int customer_id FK
        int assigned_to FK
        timestamp created_at
        timestamp updated_at
    }

    notes {
        int id PK
        text content
        int customer_id FK
        int service_request_id FK
        int created_by FK
        timestamp created_at
    }

    activity_logs {
        int id PK
        string action
        string entity_type
        int entity_id
        text description
        int user_id FK
        timestamp created_at
    }
```

## Indexes

| Table | Index | Column(s) |
|-------|-------|-----------|
| users | ix_users_email | email |
| customers | ix_customers_email | email |
| customers | ix_customers_status | status |
| customers | ix_customers_region | region |
| customers | ix_customers_assigned_to | assigned_to |
| customers | ix_customers_created_at | created_at |
| leads | ix_leads_email | email |
| leads | ix_leads_stage | stage |
| leads | ix_leads_assigned_to | assigned_to |
| leads | ix_leads_created_at | created_at |
| tasks | ix_tasks_status | status |
| tasks | ix_tasks_assigned_to | assigned_to |
| tasks | ix_tasks_due_date | due_date |
| tasks | ix_tasks_created_at | created_at |
| service_requests | ix_service_requests_status | status |
| service_requests | ix_service_requests_assigned_to | assigned_to |
| service_requests | ix_service_requests_created_at | created_at |
| notes | ix_notes_created_at | created_at |
| activity_logs | ix_activity_logs_created_at | created_at |

## Enums

- **UserRole**: ADMIN, MANAGER, STAFF
- **CustomerStatus**: ACTIVE, INACTIVE, PROSPECT, CHURNED
- **LeadStage**: NEW, CONTACTED, QUALIFIED, LOST, CONVERTED
- **LeadPriority**: LOW, MEDIUM, HIGH
- **TaskStatus**: PENDING, IN_PROGRESS, COMPLETED, CANCELLED
- **ServiceRequestStatus**: OPEN, IN_PROGRESS, RESOLVED, CLOSED
