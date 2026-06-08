# Customer Operations Management Platform

A full-stack internal operations dashboard for managing customers, leads, tasks, service requests, and operational reports. Built as a zero-cost, portfolio-safe project using only local open-source tools.

## Problem Statement

Internal business teams need a centralized system to track customer relationships, manage lead pipelines, assign tasks, handle service requests, and monitor operational metrics. This project demonstrates how to build that kind of workflow system with modern web technologies — without relying on paid cloud services.

## Features

- **JWT Authentication** with role-based access (Admin, Manager, Staff)
- **Dashboard** with KPI stat cards, monthly activity chart, and recent activity feed
- **Customer Management** — CRUD, search, filter, notes, soft-delete
- **Lead Pipeline** — stage tracking, assignment, conversion to customer
- **Task Management** — create, assign, complete, filter by status/due date
- **Service Requests** — status workflow, notes, assignment
- **SQL Reports** — customers by region, leads by stage, tasks/requests by status, monthly activity
- **Activity Logging** — automatic audit trail for key business events
- **Seed Data** — 50 customers, 25 leads, 40 tasks, 30 service requests with notes and logs

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, TypeScript, Vite, Recharts |
| Backend | FastAPI, SQLAlchemy, Pydantic |
| Database | PostgreSQL 16 |
| Auth | JWT (python-jose), bcrypt password hashing |
| Testing | Pytest, Vitest (optional) |
| Infrastructure | Docker Compose |

## Architecture

```mermaid
graph TB
    subgraph Client
        FE[React + Vite Frontend]
    end

    subgraph Server
        API[FastAPI Backend]
        AUTH[JWT Auth Middleware]
        SVC[Service Layer]
    end

    subgraph Data
        DB[(PostgreSQL)]
    end

    FE -->|REST + JWT| API
    API --> AUTH
    AUTH --> SVC
    SVC --> DB
```

## Local Setup

### Prerequisites

- Docker and Docker Compose
- Make (optional, for convenience commands)

### Quick Start

```bash
# Clone and enter the project
cd customer-operations-platform

# Copy environment file
cp .env.example .env

# Start all services
make up

# Seed the database with sample data
make seed
```

### Access Points

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| Swagger Docs | http://localhost:8000/docs |
| PostgreSQL | localhost:5432 |

> **Port conflicts?** If ports 5432, 8000, or 5173 are already in use, set `POSTGRES_PORT`, `BACKEND_PORT`, and `FRONTEND_PORT` in your `.env` file (see `.env.example`).

### Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@cop-demo.com | admin123 |
| Manager | manager@cop-demo.com | manager123 |
| Staff | staff@cop-demo.com | staff123 |

## Makefile Commands

```bash
make up      # Start all containers
make down    # Stop all containers
make seed    # Load sample data
make test    # Run backend tests
make logs    # Tail container logs
make reset   # Destroy volumes, restart, and re-seed
```

## API Documentation

- Interactive Swagger UI: http://localhost:8000/docs
- Full endpoint reference: [docs/API.md](docs/API.md)

## Tests

### Backend (Pytest)

```bash
make test
# or locally:
cd backend && pip install -r requirements.txt && pytest tests/ -v
```

### Frontend (Vitest — optional)

```bash
cd frontend
npm install
npm test
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [API Reference](docs/API.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)
- [Screenshots Guide](docs/SCREENSHOTS_GUIDE.md)
- [Resume Bullets](docs/RESUME_BULLETS.md)

## Zero-Cost Note

This project runs entirely on your local machine using Docker Compose. No paid cloud services, APIs, databases, authentication platforms, or deployment services are required. No credit card needed.

## License

MIT — Portfolio and educational use.
