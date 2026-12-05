# Project memory

## Product intent & audience

- **CareConnect** — hospital appointment management portal for reception staff (not patients).
- Core workflows: register patients, maintain doctor info, book appointments, track outcomes (Scheduled / Completed / Cancelled).
- Explicitly out of scope: backend, database, auth, prescriptions, medical records, billing, insurance, payments. FastAPI + PostgreSQL backend to be built separately; frontend must be integration-ready for it.

## Brand personality & voice

- Professional healthcare administration tone; clean, clinical, trustworthy.
- All patient/doctor data is fictional.

## Visual design & UX direction

- Palette: medical blue, turquoise, white, light grey.
- Layout: collapsible sidebar + top header; header derives page title and breadcrumbs from current route.
- Responsive tables, accessible forms with validation, modals for add/edit.
- Reusable components: `Sidebar`, `Header`, `KPICard`, `DataTable`, `Modal`, `FormField`, `StatusBadge`, `LoadingState`, `EmptyState` — pages should use these rather than inline duplicates.
- Dashboard: 6 KPI cards, status distribution donut, appointments-by-doctor bar chart, today's schedule table, quick booking button (Recharts).
- Appointments: 30-minute time slots in booking form; filters by doctor, date, status; Complete/Cancel actions on scheduled items.
- Doctors: inline one-click availability toggle (Available ↔ On Leave) in the table.
- Patients: ages calculated from date of birth; searchable by name, phone, email, or ID.

## Decisions, constraints & rationale

- Stack: Vite + React, JavaScript only (.jsx/.js) — no TypeScript; React Router, Lucide React, Recharts, Fetch API.
- Folder structure: `src/pages`, `src/components`, `src/layouts`, `src/services`, `src/data`, `src/utils`, `src/styles`.
- Mock data persisted in `localStorage`, seeded fictional records; served via centralized `src/services/api.js`.
- API layer pre-wired for: `GET /api/health`, `GET /api/dashboard`, GET/POST + PATCH `/api/patients`, `/api/doctors`, `/api/appointments` (with `{id}`).
- Env: `VITE_API_BASE_URL`, `VITE_USE_MOCKS` — switching to real backend is just env config; documented in README, `.env.example` included.
- Business rules enforced in booking logic: patient/doctor must exist, no past dates, unavailable doctors blocked, no double-booking (same doctor, same date+time, active status), dashboard counts derived from actual appointment records.
- `prop-types` ESLint rule disabled in config (plain-JS project passes props directly); keeping lint and build green is part of the workflow.
- Props/README/.gitignore maintained for GitHub and Vercel deploy; `npm install`, `npm run dev`, `npm run build` verified working.
- Beginner-friendly, modular code style.

## Open questions & assumptions

- Assume reception staff need no auth for now; auth deferred to backend phase.
- Dashboard API is expected to return resolved patient/doctor names (client shouldn't look up names from separate maps — a past bug source).
- Availability statuses currently binary (Available / On Leave); may need richer schedules when backend lands.
- Time slots fixed at 30-minute granularity — confirm with real hospital workflows.