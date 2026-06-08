# Screenshots Guide

Use these views when capturing portfolio screenshots. Start the app with `make up && make seed` first.

## 1. Login Page

- URL: http://localhost:5173/login
- Shows: branded login card with demo account credentials
- Tip: Use a clean browser window without extensions visible

## 2. Dashboard

- URL: http://localhost:5173/
- Login as: admin@cop-demo.com / admin123
- Shows: 4 stat cards, monthly activity bar chart, recent activity feed

## 3. Customer List

- URL: http://localhost:5173/customers
- Shows: searchable/filterable data table with 50 seeded customers
- Tip: Apply a region filter to show filtering in action

## 4. Customer Detail

- URL: http://localhost:5173/customers/1
- Shows: customer info panel + notes section
- Tip: Add a note before screenshot to show interactivity

## 5. Lead Pipeline

- URL: http://localhost:5173/leads
- Shows: lead table with stage dropdowns and Convert buttons
- Tip: Filter by stage "QUALIFIED" for a focused pipeline view

## 6. Tasks Page

- URL: http://localhost:5173/tasks
- Shows: task list with status badges, due dates, Complete actions

## 7. Service Requests Page

- URL: http://localhost:5173/service-requests
- Shows: request list with inline status updates

## 8. Reports Page

- URL: http://localhost:5173/reports
- Shows: pie chart (customers by region), bar charts, summary tables, monthly activity

## 9. Swagger API Docs

- URL: http://localhost:8000/docs
- Shows: auto-generated FastAPI interactive API documentation
- Tip: Expand the Customers or Reports section to show endpoint detail

## 10. Docker Containers Running

```bash
docker compose ps
```

Capture terminal output showing all three containers (postgres, backend, frontend) in "running" state.

## Screenshot Tips

- Use 1440px or 1280px browser width for consistent layout
- Dark sidebar + light content area creates good visual contrast
- Include the navbar showing logged-in user role for auth context
- For README, save images to a `docs/screenshots/` folder (create manually)
