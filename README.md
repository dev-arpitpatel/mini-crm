# Mini CRM SaaS (Production-ready starter)

## Stack
- Frontend: React + Tailwind CSS + Axios
- Backend: Node.js + Express (MVC-style) + PostgreSQL
- Auth: JWT (Bearer tokens)
- API: REST

## Local development (Docker)
1. From repo root `mini-crm-saas`, run:
   - `docker compose up --build`
2. Services:
   - Postgres: `localhost:5432`
   - Backend API: `localhost:4000`
   - Frontend: `http://localhost:3000`

The backend container runs migrations on start.

## Backend REST API (base path `/api`)
### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout` (stateless)
- `GET /api/auth/me`

### Companies
- `POST /api/companies`
- `GET /api/companies?limit=20&offset=0&search=...`
- `GET /api/companies/:id`
- `PUT /api/companies/:id`
- `DELETE /api/companies/:id`

### Contacts
- `POST /api/contacts`
- `GET /api/contacts?limit=20&offset=0&company_id=...&search=...`
- `GET /api/contacts/:id`
- `PUT /api/contacts/:id`
- `DELETE /api/contacts/:id`

### Leads (and conversion)
- `POST /api/leads`
- `GET /api/leads?limit=20&offset=0&status=...&search=...`
- `GET /api/leads/:id`
- `PUT /api/leads/:id`
- `DELETE /api/leads/:id`
- `POST /api/leads/:id/convert`

Conversion body:
```json
{
  "company_id": "uuid",
  "deal": { "title": "Deal title", "value": 10000, "stage": "new", "close_date": "2026-12-31" }
}
```

### Deals (pipeline)
- `POST /api/deals`
- `GET /api/deals?limit=20&offset=0&stage=...&company_id=...&search=...`
- `GET /api/deals/:id`
- `PUT /api/deals/:id`
- `DELETE /api/deals/:id`
- `GET /api/deals/pipeline`
- `PATCH /api/deals/:id/stage` (used by Kanban drag/drop)

Stage body:
```json
{ "stage": "proposal" }
```

### Tasks
- `POST /api/tasks`
- `GET /api/tasks?limit=20&offset=0&status=...&related_to_type=...&related_to_id=...`
- `GET /api/tasks/:id`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`

### Dashboard
- `GET /api/dashboard/summary`
- `GET /api/dashboard/activities?limit=10`

### Reports
- `GET /api/reports/leads-by-status`
- `GET /api/reports/deals-by-stage`
- `GET /api/reports/revenue-summary`

## Quick API test (curl)
1. Register:
```bash
curl -s -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin User","email":"admin@example.com","password":"password123"}'
```

2. Save `accessToken` from response and use it:
```bash
export TOKEN="PASTE_ACCESS_TOKEN_HERE"
curl -s http://localhost:4000/api/companies \
  -H "Authorization: Bearer $TOKEN"
```

3. Create a company:
```bash
curl -s -X POST http://localhost:4000/api/companies \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Acme Inc","industry":"SaaS","website":"https://acme.example","phone":"+1 555 0100","address":"123 Market St"}'
```

## Deployment
### Frontend (Vercel)
1. Deploy the `mini-crm-saas/frontend` app.
2. Set env var at build/runtime:
   - `VITE_API_BASE_URL` to your backend base URL, e.g. `https://your-backend.onrender.com`
3. Ensure CORS origin matches your Vercel URL (update backend `CORS_ORIGIN` env).

### Backend (Render / AWS)
1. Deploy using Docker image (`mini-crm-saas/backend/Dockerfile`).
2. Required env vars:
   - `NODE_ENV`
   - `PORT`
   - `DATABASE_URL`
   - `JWT_SECRET` (long random string)
   - `JWT_EXPIRES_IN` (optional)
   - `CORS_ORIGIN` (your frontend origin)
3. The container runs `npm run migrate` on startup before booting the API.

## Notes / Next steps
- Add richer UI (modals, pagination) and backgroundized activity/audit log if you want.
- Add automated tests (Jest + Supertest) and a Postman collection file if you’d like a full QA bundle.

