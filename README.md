# Institute Management Platform

A role-based institute administration and learning platform for technical training programs, built with Django REST Framework and React.

The repository includes a public website, shared authentication, Admin/Counsellor operations, Trainer tools, and a Student learning portal. Course data, leads, enrolments, batches, fees, attendance, assignments, learning materials, certificates, notifications, reports, and audit records are exposed through versioned REST APIs.

## Implemented modules

| Area | Included functionality |
|---|---|
| Public website | Home, about, course catalog/details, course finder, FAQs, contact/enquiry form, WhatsApp contact, and legal pages |
| Accounts | JWT login, refresh/logout, password reset/change, student registration, email verification and resend, role-based access |
| Courses | Course and module CRUD, public catalog/detail data, seeded syllabuses, fees, durations and career information |
| Students | Student profiles, account management, status/activation controls, admin archiving and course enrolment visibility |
| Leads | Public enquiry capture, lead filtering/status updates, follow-up dates and conversion to student accounts |
| Batches | Batch management, trainer assignment, enrolments, class sessions and schedules |
| Attendance | Session attendance records scoped by trainer/admin permissions |
| Fees | Instalments and manually recorded payments for the Phase 1 workflow |
| Learning | Learning materials, assignments and student submissions |
| Assessments | Assessment records and evaluation support |
| Certificates | Student certificate records and portal access |
| Communications | In-app notifications and public-lead email notifications |
| Reporting | Admin dashboard summaries and report endpoints |
| Colleges | College and academic records |
| Audit | Administrative audit records |
| Website content | Website content API |

Payments are currently manual/in-person instalment and payment records. Razorpay and automated payment processing are planned for a later phase.

## Roles and permissions

| Role | Portal access and scope |
|---|---|
| Admin | Full operational access, including courses, students, batches, leads, fees, reports, settings-related data and audit records |
| Counsellor | Leads, enquiries, student registration and course/batch read access; does not have fee, reporting, settings or audit access |
| Trainer | Assigned batches and students only; attendance, materials and assignments/evaluations |
| Student | Own profile, enrolments, learning resources, assignments, attendance, evaluations, fees and certificates |

Authorization is enforced by Django REST Framework permissions and role-scoped querysets. The React routes also use role guards.

All signed-in users use the common `/login` page. Successful authentication redirects to `/admin`, `/trainer`, or `/student` according to the user's role.

## Course catalog

| Code | Course | Duration | Default fee |
|---|---|---:|---:|
| PFS | Python Full Stack | 5 months | Rs 6,999 |
| JFS | Java Full Stack | 5 months | Rs 6,999 |
| PYCORE | Core Python | 3 months | Rs 4,999 |
| JCORE | Core Java | 3 months | Rs 4,999 |
| DA | Data Analytics | 4 months | Rs 6,999 |
| FED | Front-End Development | 3 months | Rs 3,999 |

Default institute, course, schedule and learning-balance values are defined in [PROJECT_PLAN.md](./PROJECT_PLAN.md) and can be overridden through environment/settings or course records where supported.

## Technology stack

- Backend: Python 3.12, Django 5.2 LTS, Django REST Framework
- Authentication: Simple JWT with rotating refresh tokens
- API: django-filter, drf-spectacular OpenAPI/Swagger
- Database: SQLite for local development; PostgreSQL 16 for Docker and production
- Frontend: React 18, Vite, TypeScript, Tailwind CSS
- Frontend state: TanStack Query, React Hook Form, Zod, Axios
- UI and motion: Framer Motion, GSAP/ScrollTrigger, `@gsap/react`, Three.js, Lenis, Lucide React
- Public site typography: Poppins headings and Inter body text
- Public animation helpers: reusable reveal, stagger, and count-up components with reduced-motion support; Lenis smooth scrolling is limited to the public layout. The homepage also has a once-per-session preloader, CSS course ticker, editable metrics in `frontend/src/lib/siteStats.ts`, and a lazy-loaded Three.js hero with static fallback and interactive shape controls.
- Testing: Django test runner/pytest, Vitest and Testing Library

## Repository layout

```text
backend/
  apps/
    accounts/       Authentication, users and verification
    attendance/     Session attendance
    assessments/    Assessments and evaluations
    audit/          Administrative audit records
    batches/        Batches, enrolments and class sessions
    certificates/   Certificate records
    colleges/       College records
    courses/        Courses and course modules
    dashboard/      Summary data
    fees/           Payments and instalments
    leads/          Enquiries and lead conversion
    learning/       Materials, assignments and submissions
    notifications/  In-app notifications
    reports/        Analytics/report endpoints
    students/       Student profiles
    trainers/       Trainer profiles
    website_content/ Public website content
  config/           Django settings and URL configuration
frontend/
  src/
    api/            Shared Axios client and API modules
    components/     Reusable UI and layout components
    features/       Module-specific screens, hooks and types
    layouts/        Public, Admin, Trainer and Student layouts
    routes/         Route definitions and guards
    store/          Authentication state
    lib/            Shared configuration and helpers
```

## Local setup

### Prerequisites

- Python 3.12
- Node.js 18 or newer
- npm
- PostgreSQL 16 only if PostgreSQL is used instead of SQLite
- Docker with Docker Compose (optional)

### Backend

On Windows PowerShell:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
python manage.py migrate
python manage.py seed_courses
python manage.py create_admin --email admin@yourdomain.com --password "Choose-A-Strong-Unique-Password"
python manage.py runserver 0.0.0.0:8000
```

On macOS/Linux:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py seed_courses
python manage.py create_admin --email admin@yourdomain.com --password "Choose-A-Strong-Unique-Password"
python manage.py runserver 0.0.0.0:8000
```

The backend automatically loads `backend/.env`. On Windows, `manage.py` also checks `%LOCALAPPDATA%\JKIT\training-center.env` first. Set `DJANGO_ENV_FILE` to use another external env file. Existing process environment values take precedence.

For a local SQLite database, use `USE_SQLITE=True` (the default) or leave it unset. For PostgreSQL, set `USE_SQLITE=False` and configure the `POSTGRES_*` variables.

Create optional demo accounts only in a SQLite development database:

```bash
python manage.py create_demo_accounts
```

This command creates sample Trainer/Student data and prints randomly generated demo passwords once. It refuses to run outside `DEBUG=True` and will not overwrite existing demo accounts.

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev -- --host 0.0.0.0
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

## Docker Compose

Copy the root example and generate a private Django secret:

```bash
Copy-Item .env.example .env
python -c "import secrets; print(secrets.token_urlsafe(50))"
```

Put the generated value in `DJANGO_SECRET_KEY` in `.env`, then run:

```bash
docker compose up --build
```

The Docker development settings use SQLite unless `USE_SQLITE=False` is added to the backend environment. To use the included PostgreSQL service, set `USE_SQLITE=False` in the root `.env` and ensure `POSTGRES_HOST=db`; the compose file sets that host inside the backend container.

Run migrations and seed the course catalog:

```bash
docker compose exec backend python manage.py migrate
docker compose exec backend python manage.py seed_courses
```

Stop services:

```bash
docker compose down
```

To remove the PostgreSQL volume as well:

```bash
docker compose down -v
```

## Service URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000/api/v1 |
| Health check | http://localhost:8000/api/v1/health |
| Swagger UI | http://localhost:8000/api/docs |
| OpenAPI schema | http://localhost:8000/api/schema |
| Django admin | http://localhost:8000/admin |

## Public and protected routes

| Area | Routes |
|---|---|
| Public | `/`, `/about`, `/courses`, `/courses/:courseCode`, `/contact`, `/privacy-policy`, `/terms`, `/cancellation-refunds` |
| Authentication | `/login`, `/register`, `/verify-email`, `/forgot-password` |
| Admin/Counsellor | `/admin`, `/admin/students`, `/admin/batches`, `/admin/leads`, `/admin/courses` |
| Admin only | `/admin/fees`, `/admin/reports` |
| Trainer | `/trainer`, `/trainer/attendance`, `/trainer/materials` |
| Student | `/student`, `/student/courses`, `/student/fees`, `/student/certificates` |

## Main API resources

The primary versioned API resources include:

- `auth/register`, `auth/verify-email`, `auth/resend-verification`, `auth/login`, `auth/refresh`, `auth/logout`, `auth/me`
- `auth/password/forgot`, `auth/password/reset`, `auth/password/change`
- `courses`, `course-modules`
- `students`
- `batches`, `enrolments`, `sessions`
- `leads`
- `dashboard`
- `trainers`
- `attendance`
- `payments`, `instalments`
- `materials`, `assignments`, `submissions`
- `assessments`
- `certificates`
- `notifications`
- `website-content`
- `colleges`
- `audit`
- `reports`

View the complete live endpoint and request/response schema at `/api/docs/`.

## Tests

Backend tests:

```bash
cd backend
python manage.py test
```

Frontend tests:

```bash
cd frontend
npm test
```

Frontend production build:

```bash
cd frontend
npm run build
```

## Email verification and SMTP

Public student registration creates Student accounts only. Admin, Counsellor and Trainer accounts are staff-provisioned. New accounts must verify email before sign-in.

Verification codes expire after `EMAIL_VERIFICATION_CODE_TTL_MINUTES`, have resend throttling through `EMAIL_VERIFICATION_RESEND_COOLDOWN_SECONDS`, and are invalidated after `EMAIL_VERIFICATION_MAX_ATTEMPTS`.

For local development:

```dotenv
EMAIL_BACKEND=django.core.mail.backends.console.EmailBackend
```

Verification messages appear in the backend terminal. For production SMTP, configure `EMAIL_BACKEND`, `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, `EMAIL_USE_TLS` or `EMAIL_USE_SSL`, and `DEFAULT_FROM_EMAIL`. Public enquiries are sent to `LEADS_NOTIFICATION_EMAIL` and remain available in the Admin/Counsellor lead area.

Never enable both `EMAIL_USE_TLS` and `EMAIL_USE_SSL`. Keep provider credentials outside source control.

## Environment variables

### Backend and Docker

| Variable | Purpose |
|---|---|
| `DJANGO_SECRET_KEY` | Required private Django secret key |
| `DJANGO_DEBUG` | `True` for local development, `False` for production |
| `DJANGO_ALLOWED_HOSTS` | Comma-separated allowed hosts |
| `CORS_ALLOWED_ORIGINS` | Comma-separated frontend origins |
| `SECURE_HSTS_SECONDS` | Production HSTS duration; defaults to one year for HTTPS deployments |
| `USE_SQLITE` | Use SQLite when `True`; use PostgreSQL variables when `False` |
| `DATABASE_URL` | PostgreSQL URL for production settings |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_HOST`, `POSTGRES_PORT` | PostgreSQL connection settings |
| `JWT_ACCESS_TOKEN_LIFETIME_MINUTES` | Access-token lifetime |
| `JWT_REFRESH_TOKEN_LIFETIME_DAYS` | Refresh-token lifetime |
| `FRONTEND_URL` | Frontend base URL |
| `INSTITUTE_NAME` | Public institute name |
| `COURSE_PFS_DURATION_MONTHS` | PFS duration |
| `COURSE_JFS_DURATION_MONTHS` | JFS duration |
| `COURSE_PYCORE_DURATION_MONTHS` | Core Python duration |
| `COURSE_JCORE_DURATION_MONTHS` | Core Java duration |
| `COURSE_DA_DURATION_MONTHS` | Data Analytics duration |
| `COURSE_FED_DURATION_MONTHS` | Front-End duration |
| `DEFAULT_CLASS_DURATION_HOURS` | Default class length |
| `WEEKDAY_CLASS_SLOTS` | Comma-separated weekday 24-hour time ranges |
| `WEEKEND_CLASS_SLOTS` | Comma-separated weekend 24-hour time ranges |
| `CLASS_THEORY_PERCENTAGE`, `CLASS_PRACTICAL_PERCENTAGE` | Learning balance |
| `EMAIL_BACKEND` | Django email backend |
| `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD` | SMTP connection settings |
| `EMAIL_USE_TLS`, `EMAIL_USE_SSL` | SMTP encryption modes |
| `DEFAULT_FROM_EMAIL` | Default sender |
| `LEADS_NOTIFICATION_EMAIL` | Public enquiry notification recipient |
| `EMAIL_VERIFICATION_CODE_TTL_MINUTES` | Verification-code lifetime |
| `EMAIL_VERIFICATION_RESEND_COOLDOWN_SECONDS` | Resend cooldown |
| `EMAIL_VERIFICATION_MAX_ATTEMPTS` | Maximum incorrect verification attempts |

### Frontend

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Backend API base URL, normally `http://localhost:8000/api/v1` |
| `VITE_INSTITUTE_NAME` | Public institute name |

Do not put secrets in `VITE_*` variables. They are bundled into the browser and are not private.

## Vercel deployment

The root [vercel.json](./vercel.json) configures Vercel services to serve the Vite frontend and Django backend.

1. Set the Vercel project root to the repository root.
2. Provision PostgreSQL through a provider such as Neon and set `DATABASE_URL`.
3. Configure `DJANGO_SETTINGS_MODULE=config.settings.prod`, `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=False`, `DJANGO_ALLOWED_HOSTS` and `CORS_ALLOWED_ORIGINS`.
4. Set `VITE_API_URL=/api/v1`, email settings and `LEADS_NOTIFICATION_EMAIL`.
5. Redeploy, then migrate and seed the database:

```bash
python manage.py migrate
python manage.py seed_courses
python manage.py create_admin --email admin@yourdomain.com --password "Choose-A-Strong-Unique-Password"
```

Run management commands locally with production database environment variables. Never commit credentials or production passwords.

Vercel's filesystem is ephemeral. Configure persistent object storage before relying on uploaded learning materials, assignments or certificate files. Configure a production email provider before relying on verification and password-reset email.
