# API Reference

Base URL: `http://localhost:8000`

Interactive docs: http://localhost:8000/docs

All endpoints under `/api/*` (except health) require a Bearer token in the `Authorization` header.

## Health

### GET /health

```bash
curl http://localhost:8000/health
```

Response:
```json
{ "status": "healthy", "service": "customer-operations-platform" }
```

## Authentication

### POST /api/auth/register

```bash
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "full_name": "Jane Doe",
    "password": "password123",
    "role": "STAFF"
  }'
```

### POST /api/auth/login

```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@cop-demo.com", "password": "admin123"}'
```

Response:
```json
{
  "access_token": "eyJ...",
  "token_type": "bearer",
  "user": { "id": 1, "email": "admin@cop-demo.com", "full_name": "Admin User", "role": "ADMIN" }
}
```

### GET /api/auth/me

```bash
curl http://localhost:8000/api/auth/me \
  -H "Authorization: Bearer <token>"
```

## Customers

### GET /api/customers

Query params: `search`, `status`, `region`, `skip`, `limit`

```bash
curl "http://localhost:8000/api/customers?search=alex&region=North" \
  -H "Authorization: Bearer <token>"
```

### GET /api/customers/{id}

### POST /api/customers

```bash
curl -X POST http://localhost:8000/api/customers \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Doe",
    "email": "jane@example.com",
    "phone": "555-123-4567",
    "city": "Boston",
    "region": "East",
    "status": "ACTIVE"
  }'
```

### PUT /api/customers/{id}

### DELETE /api/customers/{id} (Admin/Manager only — soft delete)

### POST /api/customers/{id}/notes

```bash
curl -X POST http://localhost:8000/api/customers/1/notes \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"content": "Follow-up scheduled for next week."}'
```

## Leads

### GET /api/leads?stage=NEW

### POST /api/leads

```bash
curl -X POST http://localhost:8000/api/leads \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Prospect Name",
    "email": "prospect@example.com",
    "source": "Website",
    "stage": "NEW",
    "priority": "HIGH"
  }'
```

### PUT /api/leads/{id}

### POST /api/leads/{id}/convert

Converts a lead to a customer record.

## Tasks

### GET /api/tasks?status=PENDING&due_before=2026-06-30

### POST /api/tasks

```bash
curl -X POST http://localhost:8000/api/tasks \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Follow up on inquiry",
    "description": "Call customer about proposal",
    "due_date": "2026-06-15",
    "related_customer_id": 1
  }'
```

### PUT /api/tasks/{id}

## Service Requests

### GET /api/service-requests?status=OPEN

### POST /api/service-requests

### PUT /api/service-requests/{id}

### POST /api/service-requests/{id}/notes

## Reports

### GET /api/reports/dashboard

Returns KPI stats, monthly activity, and recent activity logs.

### GET /api/reports

Returns aggregated reports:
- `customers_by_region`
- `leads_by_stage`
- `tasks_by_status`
- `service_requests_by_status`
- `monthly_activity`
