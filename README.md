# CareConnect

A professional hospital appointment management portal for reception staff:
register patients, maintain doctor information, book appointments, and track
outcomes (Scheduled / Completed / Cancelled).

Built with React + Vite (JavaScript only), React Router, Lucide React and
Recharts. All data is served from a localStorage-backed mock layer, so the app
runs fully in the browser with no backend.

## Getting started

```bash
npm install
npm run dev      # start the dev server
npm run build    # production build
npm run preview  # preview the production build
```

## Features

- **Hospital Dashboard** - KPI cards (patients, doctors, today's / scheduled /
  completed / cancelled appointments), status distribution chart, appointments
  by doctor chart, today's schedule and a quick booking button.
- **Patient Management** - searchable directory with add / edit forms and
  validation (name, date of birth, gender, phone, email, address).
- **Doctor Management** - add / edit doctors and update availability status
  (Available / On Leave) directly from the table.
- **Appointment Management** - booking form with patient and doctor selection,
  date, time slots and reason; filters by doctor, date and status; complete or
  cancel scheduled appointments.

## Business rules enforced

- Patients and doctors must exist before booking.
- Appointments cannot be booked in the past.
- Unavailable (On Leave) doctors cannot be booked.
- The same doctor cannot have two active (Scheduled) appointments at the same
  date and time.
- Dashboard counts always reflect actual appointment records.

## Project structure

```
src/
  components/   Reusable UI (Sidebar, Header, KPICard, DataTable, Modal,
                FormField, StatusBadge, LoadingState, EmptyState)
  layouts/      App shell (sidebar + header + breadcrumbs)
  pages/        Dashboard, Patients, Doctors, Appointments
  services/     api.js - centralized Fetch API functions
  data/         Seed data and localStorage mock store
  utils/        Helpers and form validation
  styles/       App stylesheet
```

## Backend integration

All data access goes through `src/services/api.js`, which is wired for these
endpoints:

| Method | Path                     |
| ------ | ------------------------ |
| GET    | /api/health              |
| GET    | /api/dashboard           |
| GET    | /api/patients            |
| POST   | /api/patients            |
| PATCH  | /api/patients/{id}       |
| GET    | /api/doctors             |
| POST   | /api/doctors             |
| PATCH  | /api/doctors/{id}        |
| GET    | /api/appointments        |
| POST   | /api/appointments        |
| PATCH  | /api/appointments/{id}   |

To connect a real backend (e.g. FastAPI + PostgreSQL, developed separately):

1. Copy `.env.example` to `.env`.
2. Set `VITE_API_BASE_URL` to your API root (for example
   `https://api.your-hospital.com/api`).
3. Set `VITE_USE_MOCKS=false`.

When mocks are enabled (the default), the same functions read and write a
localStorage-backed store seeded with fictional data, so the UI is identical
in both modes.

## Deployment (Vercel)

Push to GitHub and import the repository in Vercel. The Vite settings are
auto-detected; add the two environment variables above if you want the
deployment to talk to a live API.

All patient and doctor data in this project is fictional.
