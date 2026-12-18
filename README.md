<img width="1792" height="592" alt="Gemini_Generated_Image_m4ygukm4ygukm4yg-clean" src="https://github.com/user-attachments/assets/bce941d4-fd2a-40bc-ba6d-46656e61fbc3" />


<h1 align="center">OpenShelf</h1>

<p align="center">
  An open-source platform for sharing, discovering, and discussing educational resources — books, courses, documents, exam papers, and audio.
</p>

<p align="center">
  <a href="#-tech-stack">Tech Stack</a> ·
  <a href="#-project-structure">Structure</a> ·
  <a href="#-prerequisites">Prerequisites</a> ·
  <a href="#-getting-started">Getting Started</a> ·
  <a href="#-environment-variables">Environment Variables</a> ·
  <a href="#%EF%B8%8F-database">Database</a> ·
  <a href="#-subjects-levels-and-curricula">Taxonomy</a> ·
  <a href="#-interface-languages">Languages</a> ·
  <a href="#-background-workers">Workers</a> ·
  <a href="#-api-reference">API Reference</a> ·
  <a href="#-admin-dashboard">Admin Dashboard</a> ·
  <a href="#-running-tests">Tests</a> ·
  <a href="#-deployment">Deployment</a> ·
  <a href="#-contributing">Contributing</a>
</p>

---

## Overview

OpenShelf is a full-stack open-source platform that lets contributors upload and share educational resources, while readers can browse, search, track reading progress, organise personal lists, and join reading clubs. The platform is self-hostable, MIT-licensed, and built with a strong focus on security, moderation, and observability.

**Key capabilities at a glance:**

- Upload books, courses, documents, exam papers, and audio files
- Resources classified by education level, curriculum or exam (Sri Lankan O/L and A/L, Cambridge, IB, CBSE and 49 more) and subject, using a 279-node subject tree based on UNESCO's ISCED-F
- Resources in any of 86 languages; the interface itself in English, Sinhala and Tamil
- Full-text search powered by Meilisearch with a PostgreSQL `tsvector` fallback
- Reading clubs with threaded discussions
- Personal reading lists, bookmarks, and progress tracking
- Role-based access control (User / Moderator / Admin)
- Two-factor admin login with email OTP
- OAuth login via Google and GitHub
- Stripe-powered supporter subscription tiers
- Automated virus scanning with ClamAV on every upload
- Background job queues (BullMQ + Redis) for email, search sync, thumbnails, and notifications
- Prometheus metrics endpoint with real-time alert thresholds and a built-in monitoring dashboard
- Full audit log of staff actions

---

## 🛠 Tech Stack

### Frontend (`openshelf-web`)

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router, React Compiler) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS v4 |
| State management | Zustand |
| Forms | React Hook Form + Zod |
| Animations | Motion (Framer Motion) |
| HTTP client | Axios |
| Toasts | goey-toast |
| Icons | Lucide React |
| Theming | next-themes |
| Translations | next-intl (English, Sinhala, Tamil) |

### Backend (`openshelf-api`)

| Layer | Technology |
|---|---|
| Runtime | Node.js v22 |
| Framework | Express 5 |
| ORM | Prisma 7 (driver adapter: `@prisma/adapter-pg`) |
| Database | PostgreSQL 16 |
| Object storage | MinIO (S3-compatible) |
| Search | Meilisearch v1.10 + PostgreSQL `tsvector` fallback |
| Queue / workers | BullMQ + Redis 7 |
| Auth | JWT (access + refresh tokens) + Passport.js (OAuth) |
| CSRF | Double Submit Cookie pattern (`csrf-csrf`) |
| Email | Resend |
| Payments | Stripe |
| Virus scanning | ClamAV |
| Image processing | Sharp |
| Metrics | Prometheus (`prom-client`, `express-prom-bundle`) |
| Security | Helmet, `express-rate-limit`, bcryptjs, HIBP password check |

---

## 📁 Project Structure

The project lives in two separate repositories:

```
openshelf-api/                  # Express REST API
├── prisma/
│   ├── migrations/             # All Prisma migration files
│   ├── schema.prisma           # 20+ model Prisma schema
│   ├── seed.js                 # Seed script for development data (calls seed-taxonomy.js)
│   └── seed-taxonomy.js        # Subjects, curricula and curriculum subjects
├── docs/
│   └── API.md                  # Full endpoint reference
├── src/
│   ├── app.js                  # Express app bootstrap
│   ├── config/                 # Service configs (Prisma, MinIO, Meilisearch, Redis, Passport, badges)
│   ├── controllers/            # Route handler logic
│   ├── data/                   # Taxonomy source: subject tree, curricula, languages, Sinhala/Tamil names
│   ├── jobs/                   # Scheduled jobs (metric snapshots, badge sweeps)
│   ├── middleware/             # Auth, CSRF, error handling, rate limiting, upload, validation
│   ├── queues/                 # BullMQ queue definitions
│   ├── routes/                 # Express routers
│   ├── scripts/                # One-off scripts (Meilisearch index sync)
│   ├── services/               # Business logic (auth, stripe, search, email, badges…)
│   ├── utils/                  # Helpers (audit logging, pagination, slug, cookie utils…)
│   └── workers/                # BullMQ workers (email, notify, scan, search, thumbnail)
├── __tests__/                  # Jest + Supertest tests
├── docker-compose.yml          # Postgres, MinIO, Meilisearch, Redis, ClamAV
├── .env.example
└── package.json

openshelf-web/                  # Next.js frontend
├── messages/                   # Interface strings: en.json, si.json, ta.json
├── public/                     # Static assets
├── src/
│   ├── app/
│   │   ├── (auth)/             # Auth pages: login, register, verify-email, forgot/reset password, OAuth callback
│   │   └── (main)/             # App pages: browse, search, resource detail, clubs, lists, dashboard,
│   │                           #            user profile, settings, support, upload, admin panel
│   ├── components/
│   │   ├── admin/              # Admin dashboard components
│   │   ├── clubs/              # Discussion chat, club views
│   │   ├── contributor/        # Contributor dashboard
│   │   ├── landing/            # Landing page sections (Hero, Features, CTA…)
│   │   ├── layout/             # Navbar, notification bell, search bar
│   │   ├── lists/              # Reading list components
│   │   ├── profile/            # User profile, badge list
│   │   ├── resource/           # Resource cards, detail, upload form, PDF viewer, audio player…
│   │   ├── search/             # Search filters, result cards
│   │   ├── settings/           # Settings sections (profile, security, subscription, notifications…)
│   │   ├── support/            # Support / pricing page
│   │   └── ui/                 # Shared UI (Pagination, Toaster)
│   ├── hooks/                  # Custom React hooks
│   ├── i18n/                   # Locale list and per-request locale detection
│   ├── lib/                    # API client, server API helpers, error handling, HIBP, utils
│   ├── store/                  # Zustand auth store
│   └── types/                  # Shared TypeScript types
├── .env.example
└── package.json
```

---

## ✅ Prerequisites

Make sure the following are installed before you begin:

- **Node.js** v22+ and **npm**
- **Docker** and **Docker Compose** (for running Postgres, MinIO, Meilisearch, Redis, and ClamAV locally)
- **Git**

> **Windows users:** The project is actively developed on Windows. All commands below work in PowerShell or Git Bash.

---

## 🚀 Getting Started

### 1. Clone the repositories

```bash
git clone git@github.com:ayomalbanneka/openshelf.git
```

### 2. Start the infrastructure services

From the `openshelf-api` directory, bring up all backing services with Docker Compose:

```bash
cd openshelf-api
docker compose up -d
```

This starts:

| Service | Port | Notes |
|---|---|---|
| PostgreSQL 16 | `5433` | Main database |
| MinIO | `9000` / `9001` | Object storage (console at `:9001`) |
| Meilisearch | `7700` | Full-text search engine |
| Redis 7 | `6379` | BullMQ queue backend |
| ClamAV | `3310` | Virus scanner — takes ~2 min on first run to download signatures |

> **MinIO bucket:** The `minio_init` container automatically creates the `openshelf` bucket and sets it to public-download access on first boot.

### 3. Set up the API

```bash
cd openshelf-api
npm install
cp .env.example .env
# → Edit .env with your values (see Environment Variables below)

npm run db:migrate      # Run all Prisma migrations
npm run db:generate     # Generate the Prisma client
npm run db:seed         # Seed demo users, resources and the full taxonomy
npm run dev             # Start the API in dev mode (nodemon)
```

`db:seed` refuses to run until `SEED_ADMIN_PASSWORD` and `SEED_DEMO_PASSWORD` are set in `.env`. It creates `admin@openshelf.dev` and `demo@openshelf.dev` with those passwords. Staff sign in at `/admin/login`, which emails a one-time code, so `RESEND_API_KEY` needs to work too.

Already have a database from before the taxonomy existed? Stop the dev server, then apply the migration, rebuild the Prisma client and load the subjects and curricula:

```bash
npm run db:migrate         # applies the add_education_taxonomy migration
npm run db:generate        # rebuilds the Prisma client; skipping this gives "Unknown argument `parentId`"
npm run db:seed:taxonomy   # safe to re-run; upserts by slug and leaves admin-made categories alone
npm run search:sync        # re-index so search knows the new subject names
```

The API will be available at `http://localhost:4000`.

### 4. Set up the frontend

```bash
cd openshelf-web
npm install
cp .env.example .env.local
# → Edit .env.local with your values (see Environment Variables below)

npm run dev             # Start the Next.js dev server
```

The frontend will be available at `http://localhost:3000`.

### 5. Sync Meilisearch (optional but recommended)

If you seeded data or already have resources in the database, sync them into Meilisearch:

```bash
cd openshelf-api
npm run search:sync
```

---

## 🔐 Environment Variables

### API — `openshelf-api/.env`

```env
# Server
PORT=4000
NODE_ENV=development
CLIENT_URL=http://localhost:3000
WEB_URL=http://localhost:3000
API_URL=http://localhost:4000

# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5433/openshelf_db"

# Seed passwords (used only by prisma/seed.js)
SEED_ADMIN_PASSWORD=
SEED_DEMO_PASSWORD=

# JWT
JWT_SECRET=your_jwt_access_secret_here
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET=your_jwt_refresh_secret_here
JWT_REFRESH_EXPIRES_IN=30d

# Cookie signing (also used as CSRF secret)
COOKIE_SECRET=your_cookie_secret_here

# MinIO / S3-compatible storage
STORAGE_ENDPOINT=http://localhost:9000
STORAGE_ACCESS_KEY=minioadmin
STORAGE_SECRET_KEY=minioadmin
STORAGE_BUCKET=openshelf
STORAGE_REGION=ap-southeast-1
STORAGE_PUBLIC_URL=http://localhost:9000/openshelf

# Meilisearch
MEILISEARCH_HOST=http://localhost:7700
MEILISEARCH_API_KEY=changeme_master_key

# Email (Resend)
RESEND_API_KEY=re_your_api_key_here
EMAIL_FROM=noreply@yourdomain.com
APP_URL=http://localhost:3000

# OAuth
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=

# Stripe (optional — required for supporter subscriptions)
STRIPE_SECRET_KEY=
STRIPE_SUPPORTER_PRICE_ID=
STRIPE_PATRON_PRICE_ID=
STRIPE_WEBHOOK_SECRET=

# Redis
REDIS_URL=redis://localhost:6379

# ClamAV
CLAMAV_HOST=127.0.0.1
CLAMAV_PORT=3310

# Monitoring alert thresholds (admin email alerts)
ALERT_ERROR_RATE_PCT=5
ALERT_P95_MS=2000
ALERT_MEMORY_PCT=85
ALERT_DB_LATENCY_MS=500
ALERT_COOLDOWN_MINUTES=30
ALERT_RECIPIENT_EMAILS=admin@yourdomain.com

# Prometheus scrape token (GET /metrics/prometheus, header x-metrics-token).
# Always set it: when empty the endpoint is public.
METRICS_TOKEN=
```

### Frontend — `openshelf-web/.env.local`

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
NEXT_PUBLIC_APP_NAME=OpenShelf
NEXT_PUBLIC_APP_URL=http://localhost:3000
# Must match STORAGE_PUBLIC_URL in the API; next/image only loads covers from here
NEXT_PUBLIC_STORAGE_URL=http://localhost:9000/openshelf
```

---

## 🗄️ Database

OpenShelf uses **PostgreSQL 16** with **Prisma 7** as the ORM.

> **Important:** Prisma 7 requires the `@prisma/adapter-pg` driver adapter. The `prisma/schema.prisma` does not use the `url` field in `datasource db` directly — the connection is established in `src/config/prisma.js` using the adapter. Do not remove or bypass the adapter setup.

### Schema overview

The Prisma schema defines 20+ models. The main ones are:

| Model | Description |
|---|---|
| `User` | Platform accounts. Supports local auth and OAuth (Google, GitHub). Roles: `USER`, `MODERATOR`, `ADMIN`. |
| `Resource` | The core content model. Types: `BOOK`, `COURSE`, `EXAM_PAPER`, `DOCUMENT`, `AUDIO`. Carries `level`, `curriculumId`, `categoryId` and `language`, plus a `tsvector` column for PostgreSQL full-text search. |
| `Category` | The subject tree (three levels, ISCED-F 2013), with `iscedCode`, search `aliases` and Sinhala/Tamil `translations`. |
| `Curriculum` | An exam or programme (GCE A/L, Cambridge IGCSE, IB DP…) with the levels it covers. |
| `CurriculumSubject` | Which subjects a curriculum offers. Filled in for the Sri Lankan exams. |
| `Tag` / `ResourceTag` | Many-to-many tag system. |
| `Lesson` | Ordered lessons belonging to a `COURSE` resource. |
| `ExamPaper` | Metadata extension for `EXAM_PAPER` resources (subject, year, grade, institution). |
| `Submission` | User submissions against exam papers. |
| `Review` | One star-rating + comment per user per resource. |
| `ReadingProgress` | Per-user, per-resource progress tracking (current page, percentage, completed). |
| `ReadingList` / `ReadingListItem` | User-curated ordered lists of resources. |
| `Bookmark` | Quick-save a resource for later. |
| `Club` / `ClubMember` / `ClubDiscussion` | Reading clubs with role-based membership (`OWNER`, `MODERATOR`, `MEMBER`). |
| `Comment` | Threaded comments on resources and club discussions. |
| `Report` | User-submitted content reports with moderation workflow. |
| `Notification` | In-app notifications (new follower, comment, published/rejected resource, club invite). |
| `Subscription` | Stripe-backed supporter tiers (`SUPPORTER`, `PATRON`). |
| `RefreshToken` | Hashed refresh tokens for secure JWT rotation. |
| `StaffInvite` | Email-based invite flow for onboarding moderators and admins. |
| `EmailVerification` | OTP codes for email verification and admin 2FA. |
| `AuditLog` | Immutable log of all admin and moderator actions. |
| `MetricSnapshot` | Time-series performance snapshots (RPM, error rate, p95 latency, memory, DB latency). |
| `AlertState` | Tracks which metric alert thresholds are currently breached, with cooldown logic. |

### Common database commands

```bash
# Apply pending migrations
npm run db:migrate

# Re-generate the Prisma client after schema changes
npm run db:generate

# Open Prisma Studio (visual DB browser)
npm run db:studio

# Seed the database with demo categories, users, and resources
npm run db:seed
```

### Adding a migration

After editing `prisma/schema.prisma`:

```bash
npx prisma migrate dev --name describe_your_change
```

---

## 🎓 Subjects, levels and curricula

OpenShelf is for school students sitting O/L and A/L (and their equivalents elsewhere) as much as for university students, so every resource is classified three ways:

| Axis | Field | Values |
|---|---|---|
| Level | `Resource.level` (enum) | `PRIMARY`, `LOWER_SECONDARY`, `UPPER_SECONDARY` (O/L, GCSE, IGCSE), `PRE_UNIVERSITY` (A/L, A Level, IB Diploma), `UNDERGRADUATE`, `POSTGRADUATE`, `PROFESSIONAL`, `GENERAL`. Based on ISCED 2011. |
| Curriculum | `Resource.curriculumId` | 53 exams and programmes: 4 Sri Lankan, 12 international boards (Cambridge, IB, Edexcel and others), and national systems from India, Pakistan, Bangladesh, Nepal, Singapore, Malaysia, East and West Africa, Europe, East Asia, the US, Australia and New Zealand. Optional. |
| Subject | `Resource.categoryId` | Broad field → detailed field → subject, 279 nodes, based on ISCED-F 2013. Databases seeded before the taxonomy also keep the old "Academic" category. Filtering by a field includes every subject under it. |

Language is a fourth filter: 86 codes (ISO 639-1 plus `fil` and `mul`).

The data lives in `openshelf-api/src/data/` and is the single source for the database seed, the API's validation and the web app's pickers. `GET /api/taxonomy` returns all of it in one response. To add a subject or curriculum, edit `taxonomy.js` (and `taxonomy-i18n.js` for the Sinhala and Tamil names), then run `npm run db:seed:taxonomy`.

---

## 🌐 Interface languages

The web app's interface is translated into English, Sinhala and Tamil with `next-intl`. Strings live in `openshelf-web/messages/{en,si,ta}.json`; a key missing from Sinhala or Tamil falls back to English instead of showing the key.

The language is chosen per request: the `NEXT_LOCALE` cookie (set by the switcher in the top bar) wins, then the browser's `Accept-Language` if it starts with `si` or `ta`, then English. There are no locale prefixes in URLs.

Subject, level and curriculum names come translated from the API (`translations.si`, `translations.ta`). Resource content itself is never translated; that is what the resource `language` field is for.

---

## ⚙️ Background Workers

The API runs five BullMQ workers, all backed by Redis. They start automatically when `NODE_ENV !== 'test'`.

| Worker | Queue | What it does |
|---|---|---|
| `email.worker.js` | `email` | Sends transactional emails via Resend |
| `notify.worker.js` | `notify` | Creates in-app notifications (new follower, comments, publish status) |
| `scan.worker.js` | `scan` | Downloads uploaded files from MinIO and scans them with ClamAV. Marks resources as `CLEAN`, `INFECTED`, or `ERROR`. Infected files are moved to a quarantine prefix in MinIO. |
| `search.worker.js` | `search` | Indexes new or updated resources in Meilisearch |
| `thumbnail.worker.js` | `thumbnail` | Generates thumbnails for uploaded resources using Sharp |

### Scheduled jobs

| Job | Schedule | What it does |
|---|---|---|
| `snapshotMetrics.job.js` | Every minute | Captures a `MetricSnapshot` row (RPM, error rate, p95, memory, DB latency) and triggers email alerts when thresholds are breached |
| `badgeSweep.job.js` | Periodic | Evaluates all users against badge criteria and awards any newly earned badges |

---

## 📡 API Reference

The full reference, with every route, body field, status code and role, is in [`openshelf-api/docs/API.md`](openshelf-api/docs/API.md). The short version:

- Everything is under `/api`, except `/health` and `/metrics/*`.
- Sessions are httpOnly cookies (`access_token` for 15 minutes, `refresh_token` for 30 days). `Authorization: Bearer` works for clients without cookies.
- `POST`, `PUT`, `PATCH` and `DELETE` need an `x-csrf-token` header from `GET /api/csrf-token`. The token is tied to the session, so fetch a new one after signing in or out.
- Resources and clubs are addressed by slug (`/api/resources/introduction-to-algorithms`); most other records by ID.
- Lists return `{ data, meta: { total, page, limit, pages } }`, with `limit` capped at 100.
- Field validation errors are `422` with `{ errors: [{ field, message }] }`; everything else is `{ message }`.

| Area | Base path | Notes |
|---|---|---|
| Auth | `/api/auth` | Register, verify email, sign in, refresh, password reset, Google and GitHub OAuth, two-step staff sign-in |
| Taxonomy | `/api/taxonomy`, `/api/categories` | Levels, curricula, subject tree, languages |
| Resources | `/api/resources` | List with filters, search, upload, edit, reviews, bookmarks, comments, reports |
| Reading | `/api/progress`, `/api/lists` | Progress tracking and reading lists |
| Community | `/api/clubs`, `/api/users`, `/api/comments`, `/api/notifications` | Clubs and discussions, profiles, following, notifications |
| Payments | `/api/payments` | Stripe checkout, billing portal, webhook |
| Admin | `/api/admin` | Moderation queue, users, categories, tags, staff, reports, audit log, quarantine |
| Metrics | `/metrics` | Prometheus scrape and admin dashboard data |

---

## 🛡️ Admin Dashboard

The admin dashboard is accessible at `/admin` and is protected by the two-step login flow (`/admin/login` → email OTP → session). Access requires an `ADMIN` or `MODERATOR` role.

### Admin pages

| Page | Role required | Description |
|---|---|---|
| `/admin` | ADMIN / MOD | Dashboard with platform-wide statistics |
| `/admin/pending` | ADMIN / MOD | Review and publish or reject uploaded resources |
| `/admin/resources` | ADMIN | Browse and manage all published resources |
| `/admin/quarantine` | ADMIN | Resources flagged as infected or scan errors by ClamAV |
| `/admin/users` | ADMIN | View, activate/deactivate, and update user roles |
| `/admin/clubs` | ADMIN | Browse and delete clubs |
| `/admin/categories` | ADMIN | Create and delete categories |
| `/admin/tags` | ADMIN | Manage tags |
| `/admin/staff` | ADMIN | Invite moderators and admins via email, revoke access |
| `/admin/reports` | ADMIN / MOD | Review user-submitted content reports |
| `/admin/audit` | ADMIN | Full immutable audit log of all staff actions |
| `/admin/monitoring` | ADMIN | Real-time performance monitoring with alerting thresholds |

### Role permissions summary

| Action | USER | MODERATOR | ADMIN |
|---|---|---|---|
| Upload resources | ✓ | ✓ | ✓ |
| Publish / reject resources | — | ✓ | ✓ |
| Bulk publish / reject | — | ✓ | ✓ |
| Delete any resource | — | — | ✓ |
| Manage users | — | — | ✓ |
| Manage categories & tags | — | — | ✓ |
| Manage staff | — | — | ✓ |
| View audit log | — | — | ✓ |
| View monitoring | — | — | ✓ |
| Review reports | — | ✓ | ✓ |

### Staff invite flow

Admins can invite new moderators or admins by email from `/admin/staff`. The invitee receives an email with a signed invite link that leads to `/admin/accept-invite`, where they set their password and activate their account. Invites expire after 48 hours. If the email already belongs to an account, that account is promoted straight away with no acceptance step.

---

## 🧪 Running Tests

### Unit tests (Jest)

```bash
cd openshelf-api
npm test
```

Tests use **Jest** and **Supertest** against the Express app and cover the health check and CSRF token. They import the whole app, so they need an `.env`: copy `.env.example` and fill in at least `DATABASE_URL`, the JWT and cookie secrets, and any non-empty `GOOGLE_CLIENT_ID` and `GITHUB_CLIENT_ID` (Passport refuses to start without them). Jest also prints a warning that a worker didn't exit cleanly because something in the app keeps a handle open. The tests still pass.

### API tests (Postman)

The **OpenShelf** Postman collection exercises every endpoint end to end: about 150 requests in 13 folders, each with tests, plus an **OpenShelf · Local** environment. The collection fetches CSRF tokens itself and keeps the session in Postman's cookie jar.

1. Start the API against a seeded database.
2. Select **OpenShelf · Local** and check `baseUrl` (default `http://localhost:4000`).
3. Run the collection. It registers a throwaway member, creates its own data and cleans most of it up.

The Admin folder skips itself until a staff session exists. To run it: set `adminPassword`, run once so **Admin sign-in · step 1** emails a code, paste the code into `adminOtp`, and run the Admin folder again. Uploads, Stripe and the destructive staff actions are off until you set `runUploads`, `runPayments` or `runDestructive` to `true`.

To run it in CI or a terminal, export the collection and environment from Postman and use Newman:

```bash
npx newman run OpenShelf.postman_collection.json -e OpenShelf-Local.postman_environment.json
```

---

## 🔒 Security Notes

- **CSRF protection** — The Double Submit Cookie pattern is applied to all mutating API endpoints. Every frontend request fetches a `csrfToken` from `GET /api/csrf-token` and sends it as the `x-csrf-token` header. The Stripe webhook endpoint is explicitly exempted.
- **Rate limiting** — Auth endpoints are configured with per-IP limits: 10 requests / 15 min for registration and login, 5 requests / hour for admin login, 10 OTP attempts / 30 min. The key generator is currently broken, so these limits do not trip; see Known issues in [`docs/API.md`](openshelf-api/docs/API.md#known-issues).
- **JWT storage** — Access tokens are stored in `HttpOnly` cookies (not `localStorage`), marked `Secure` and `SameSite=Strict` in production. Refresh tokens are hashed in the database.
- **Admin 2FA** — Admin login requires a two-step flow: password + a time-limited email OTP.
- **Virus scanning** — Every uploaded file is queued for ClamAV scanning immediately after upload. Until the scan completes, resources remain in a `PENDING` scan state. Infected files are moved to quarantine storage and the resource is flagged in the admin panel.
- **File type validation** — MIME types are validated from the file's actual bytes using `file-type`, not just the file extension.
- **HIBP integration** — Passwords are checked against the Have I Been Pwned breached-password database during registration and password changes.
- **Helmet** — HTTP security headers are set on all responses.

---

## 📊 Monitoring & Alerting

OpenShelf exposes a Prometheus scrape endpoint at `/metrics/prometheus` (send `METRICS_TOKEN` in the `x-metrics-token` header) and captures minute-by-minute metric snapshots in the database.

### Alert thresholds

Configured via environment variables:

| Variable | Default | Description |
|---|---|---|
| `ALERT_ERROR_RATE_PCT` | `5` | Alert when HTTP error rate exceeds this percentage |
| `ALERT_P95_MS` | `2000` | Alert when p95 response latency exceeds this in ms |
| `ALERT_MEMORY_PCT` | `85` | Alert when system memory usage exceeds this percentage |
| `ALERT_DB_LATENCY_MS` | `500` | Alert when database query latency exceeds this in ms |
| `ALERT_COOLDOWN_MINUTES` | `30` | Minimum minutes between repeated alerts for the same metric |
| `ALERT_RECIPIENT_EMAILS` | — | Comma-separated list of emails to receive alert notifications |

When a threshold is breached, the system sends an alert email and records the breach in `AlertState`. Alerts respect the cooldown period to prevent email flooding. The admin monitoring dashboard shows the live state and history charts.

---

## 🚢 Deployment

### API (Node.js)

The API is a standard Node.js/Express app. You can deploy it to any platform that runs Node.js 22+: a VPS, Railway, Render, Fly.io, etc.

```bash
# Production start
npm start
```

For production, ensure:
- `NODE_ENV=production` is set
- All environment variables are configured (especially `COOKIE_SECRET`, `JWT_SECRET`, `JWT_REFRESH_SECRET`)
- Your MinIO instance (or S3-compatible storage) is reachable from the API
- ClamAV is running and reachable at `CLAMAV_HOST:CLAMAV_PORT`
- Redis is running and reachable at `REDIS_URL`

### Frontend (Next.js)

```bash
npm run build
npm start
```

The frontend can be deployed to Vercel, Netlify, or any Node.js host. Set the environment variables in your hosting provider's dashboard.

### Stripe webhook (production)

In production you must register your webhook endpoint with Stripe. Point it to `https://yourdomain.com/api/payments/webhook` and subscribe to these events:

```
customer.subscription.created
customer.subscription.updated
customer.subscription.deleted
invoice.payment_succeeded
invoice.payment_failed
```

Copy the webhook signing secret from the Stripe dashboard and set it as `STRIPE_WEBHOOK_SECRET`.

### OAuth callbacks (production)

Register the following redirect URIs in your Google Cloud Console and GitHub OAuth App settings:

```
https://yourdomain.com/api/auth/google/callback
https://yourdomain.com/api/auth/github/callback
```

---

## 🤝 Contributing

Contributions are welcome. Please follow these steps:

1. Fork the repository and create a feature branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. Make your changes. Keep commits focused and write clear commit messages.
3. Run the test suite before opening a PR:
   ```bash
   npm test
   ```
4. Open a pull request against `main` with a clear description of what was changed and why.

### Code conventions

- **API:** ES modules (`"type": "module"`), camelCase throughout, `authenticate` always followed by `authorize` in route middleware chains. Use `cuid()` for all new IDs.
- **Frontend:** TypeScript strict mode. Components live in `src/components/`, pages in `src/app/`. Avoid putting business logic directly in page components — extract it into components or hooks.
- **Database:** Always create a migration for schema changes. Never edit existing migration files.

---

## 📄 License

OpenShelf is open-source software licensed under the [MIT License](LICENSE).
