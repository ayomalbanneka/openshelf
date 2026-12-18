# OpenShelf API reference

This is the reference for the Express API in `openshelf-api`. Every route the server mounts is listed here, grouped the way the routers are. For a runnable version with tests on every request, use the **OpenShelf** collection and the **OpenShelf · Local** environment in the team's Postman workspace (see [Testing with Postman](#testing-with-postman)).

Base URL in development: `http://localhost:4000`. Everything lives under `/api` except `/health` and `/metrics/*`.

## Contents

- [Conventions](#conventions)
- [Sessions and cookies](#sessions-and-cookies)
- [CSRF](#csrf)
- [Errors and status codes](#errors-and-status-codes)
- [Rate limits](#rate-limits)
- [Taxonomy: levels, curricula, subjects, languages](#taxonomy-levels-curricula-subjects-languages)
- Endpoints: [Health](#health) · [Auth](#auth) · [Taxonomy and categories](#taxonomy-and-categories) · [Resources](#resources) · [Reviews and bookmarks](#reviews-and-bookmarks) · [Comments](#comments) · [Reading progress](#reading-progress) · [Reading lists](#reading-lists) · [Clubs](#clubs) · [Users](#users) · [Tags](#tags) · [Notifications](#notifications) · [Reports](#reports) · [Payments](#payments) · [Admin](#admin) · [Metrics](#metrics)
- [Testing with Postman](#testing-with-postman)
- [Known issues](#known-issues)

## Conventions

Request and response bodies are JSON unless a route says multipart. IDs are cuids (`cmxrq7x1o009gww7dp58p8xrh`). Resources and clubs are addressed by **slug** in URLs; most other things by ID.

Paginated lists accept `page` (from 1) and `limit` (capped at 100) and answer with:

```json
{ "data": [ ... ], "meta": { "total": 42, "page": 1, "limit": 15, "pages": 3 } }
```

The default `limit` is 15 (`src/utils/pagination.js`), except the resource list and search, which default to 20.

In the tables below, **Auth** means:

| Value | Meaning |
|---|---|
| none | Public. |
| member | Any signed-in account. |
| owner | Signed in, and the record must belong to you (admins can act on any). |
| staff | `ADMIN` or `MODERATOR`. |
| admin | `ADMIN` only. Moderators get `403`. |

## Sessions and cookies

Signing in sets two httpOnly cookies:

| Cookie | Lifetime | Use |
|---|---|---|
| `access_token` | 15 minutes | Sent on every request. |
| `refresh_token` | 30 days | Exchanged at `POST /api/auth/refresh` for a new access token. Stored hashed in `RefreshToken`. |

Both are `SameSite=Lax` in development and `SameSite=Strict; Secure` when `NODE_ENV=production`.

Clients that can't hold cookies may send `Authorization: Bearer <access token>` instead. When both are present, the cookie wins.

There is one session per cookie jar. Signing in as staff replaces a member session.

## CSRF

`POST`, `PUT`, `PATCH` and `DELETE` under `/api` need a CSRF token (double-submit pattern, `csrf-csrf`):

1. `GET /api/csrf-token` returns `{ "csrfToken": "..." }` and sets a `csrf_token` cookie.
2. Send the token in the `x-csrf-token` header with the unsafe request.

The token is bound to your session (the `access_token` cookie, or `refresh_token`, or IP plus user agent when signed out). **It changes when you sign in, refresh or sign out**, so fetch a new one after any of those. A stale or missing token gets `403` with `invalid csrf token`.

Not CSRF-protected: `/api/categories`, `/api/taxonomy`, `/health`, `/metrics/*`, and the Stripe webhook.

## Errors and status codes

Errors are `{ "message": "..." }`. Field validation (express-validator) is the exception: it returns `422` with one entry per bad field.

```json
{
  "errors": [
    { "field": "name", "message": "Name must be at least 2 characters" },
    { "field": "email", "message": "Enter a valid email" }
  ]
}
```

| Code | When |
|---|---|
| `200` / `201` | Success / created. |
| `400` | A check the controller does itself (unknown report reason, missing file, owner leaving a club, already a member), a file type or size the upload rejects, or a linked ID that doesn't exist (Prisma `P2003`). |
| `401` | Not signed in, wrong credentials, deactivated account, or an expired access token. |
| `403` | Signed in but the role isn't allowed, a staff account at the member sign-in, or a bad CSRF token. |
| `404` | Not found (including Prisma `P2025`). |
| `409` | Unique conflict: email in use, already bookmarked or reviewed or following, category still in use. |
| `422` | Field validation failed. |
| `429` | Rate limited (see below). |
| `500` | Unhandled error. In development the body also carries `stack`. |

## Rate limits

`src/middleware/rateLimiter.js` configures three per-IP limiters:

| Limiter | Window | Max | Routes |
|---|---|---|---|
| `authLimiter` | 15 minutes | 10 | register, login, forgot-password |
| `adminAuthLimiter` | 1 hour | 5 | admin/login |
| `otpLimiter` | 30 minutes | 10 | verify-email, admin/verify, reset-password |

**They are not working at the moment.** See [Known issues](#known-issues).

## Taxonomy: levels, curricula, subjects, languages

Resources are classified on three axes, plus language. The source data lives in `src/data/taxonomy.js`, `src/data/taxonomy-i18n.js` and `src/data/languages.js`, and `npm run db:seed:taxonomy` writes it to the database.

**Level** (`Resource.level`, enum, ISCED 2011): `PRIMARY`, `LOWER_SECONDARY`, `UPPER_SECONDARY` (O/L, GCSE, IGCSE, Class 10), `PRE_UNIVERSITY` (A/L, A Level, IB Diploma, Class 12), `UNDERGRADUATE`, `POSTGRADUATE`, `PROFESSIONAL`, `GENERAL`.

**Curriculum** (`Resource.curriculumId`, table `Curriculum`): 53 exams and programmes, for example `lk-gce-ol`, `lk-gce-al`, `cambridge-igcse`, `cambridge-a-level`, `ib-dp`, `in-cbse`. Each lists the levels it covers. The Sri Lankan exams also list the subjects they offer (`CurriculumSubject`), which the upload form uses to narrow the subject picker.

**Subject** (`Resource.categoryId`, table `Category`): a three-level tree of 279 nodes based on ISCED-F 2013 (databases seeded before the taxonomy also keep the old `academic` category, so `GET /api/taxonomy` may return 280). Broad field (`ict`) → detailed field (`software-and-applications-development`) → subject (`computer-science`). Each node may have `iscedCode`, `aliases` (searchable alternative names, e.g. "CS") and `translations`. Filtering by a node includes everything under it.

**Language** (`Resource.language`): one of 86 codes, ISO 639-1 plus `fil` (Filipino) and `mul` (multiple languages).

Names have Sinhala and Tamil versions in `translations: { si, ta }`.

Anything that writes these fields validates them: an unknown `level` or `language` on the member routes is a `422`; an unknown `curriculumId` or `categoryId` is a `400`. The admin editor returns `400` for all four.

## Health

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/health` | none | `{ "status": "ok", "env": "development" }`. |
| GET | `/api/csrf-token` | none | See [CSRF](#csrf). |

## Auth

Mounted at `/api/auth`.

| Method | Path | Auth | Body | Returns |
|---|---|---|---|---|
| POST | `/register` | none | `name` (2+ chars), `email`, `password` (8+) | `200 { user }` and session cookies. Emails a 6-digit verification code. `409` email in use, `403` the email has a pending staff invite. |
| POST | `/verify-email` | member | `code` (6 digits) | `200`. |
| POST | `/resend-code` | member | none | `200`. Says so if already verified. |
| POST | `/login` | none | `email`, `password` | `200 { user }` and cookies. `401` wrong credentials or deactivated, `403` staff account. |
| POST | `/admin/login` | none | `email`, `password` | `200 { userId, message }`. Emails an `ADMIN_2FA` code and invalidates earlier ones. `403` not a staff account. |
| POST | `/admin/verify` | none | `userId`, `code` | `200 { user }` and cookies. Codes are single use. |
| POST | `/forgot-password` | none | `email` | `200` whether or not the email exists. |
| POST | `/reset-password` | none | `email`, `code`, `newPassword` (8+) | `200`. |
| POST | `/accept-invite` | none | `token`, `name`, `password` | Creates the staff account from an invite email. |
| POST | `/refresh` | refresh cookie | none | `200`, new `access_token`. |
| GET | `/me` | member | | `200 { user }`. |
| POST | `/logout` | member | none | `200`. Revokes the refresh token, clears cookies. |
| GET | `/google`, `/github` | none | | `302` to the provider. Browser only. |
| GET | `/google/callback`, `/github/callback` | none | | Provider callback. Sets the cookies and redirects to the web app's `/auth/callback`, or to `/login?error=oauth_failed` (`account_exists` if the email is already registered another way). |

## Taxonomy and categories

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/api/taxonomy` | none | `{ levels, curricula, categories, languages }` in one response, cached for 5 minutes. `categories` is flat with `parentId`. Each curriculum has `levels` and `subjectIds`. |
| GET | `/api/categories` | none | The broad fields (top-level categories) in display order. |

## Resources

Mounted at `/api/resources`.

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/` | none | Published resources. Filters below. |
| GET | `/search` | none | Full-text search. `q` (2+ characters, shorter returns an empty page) plus `type`, `language`, `level`, `curriculum`, `category`, `page`, `limit`. Uses Meilisearch (typo-tolerant; searches title, author, description, tags, subject name and aliases, curriculum name) and falls back to PostgreSQL if Meilisearch is down. |
| GET | `/:slug` | none | One resource with category (and parent), curriculum, uploader, tags, lessons and exam details. Counts a view. |
| POST | `/` | member | Create. See below. New resources are unpublished until staff publish them. |
| PATCH | `/:slug` | owner | Update metadata. Send only what changes. `curriculumId: ""` clears it. Re-indexed for search. |
| DELETE | `/:slug` | owner | Deletes the resource and its files. |

**List filters** for `GET /api/resources`:

| Parameter | Meaning |
|---|---|
| `page`, `limit` | Default limit 20, max 100. |
| `sort` | `newest` (default), `oldest`, `popular`, `title`. |
| `type` | `BOOK`, `COURSE`, `EXAM_PAPER`, `DOCUMENT`, `AUDIO`. |
| `level` | A level value. Unknown values are ignored. |
| `curriculum` | A curriculum slug, e.g. `lk-gce-al`. |
| `category` | A category slug. Matches the node and all its descendants. An unknown slug returns an empty page. |
| `language` | A language code. |
| `subject`, `year` | Exam papers only: the paper's subject text and year. |
| `search` | Simple text match. Use `/search` for real search. |

**Creating a resource.** Send `multipart/form-data`. A file in `file` is required for every type except `COURSE`. Courses can be sent as JSON.

| Field | Rules |
|---|---|
| `title` | Required. |
| `type` | Required. One of the five types. |
| `categoryId` | Required. |
| `level`, `curriculumId`, `language` | Optional. Must exist in the taxonomy. |
| `description`, `author`, `publisher`, `publicationYear`, `pageCount`, `tags` | Optional. |
| `examSubject`, `examYear` | Required when `type` is `EXAM_PAPER`. `examType` optional: `PAST_PAPER`, `MODEL_PAPER`, `ASSIGNMENT`, `QUIZ`. |
| `lessons` | Required for `COURSE`: a JSON-encoded **string**, `'[{"title":"Lesson 1","duration":"12:40"}]'`. Lesson files go in `lessonFile_0`, `lessonFile_1`, and so on; a lesson without one is saved with `fileUrl: "pending"`. |
| `file` | PDF, Word, EPUB, MP3, WAV, OGG, MP4, MOV, AVI, MKV, JPEG, PNG or WebP, up to 500 MB. The type is checked from the bytes, not the extension. |
| `thumbnail` | Optional cover image. |

Every upload is queued for a ClamAV scan (`scanStatus` goes from `PENDING` to `CLEAN`, `INFECTED` or `ERROR`). Infected files move to quarantine.

## Reviews and bookmarks

Under `/api/resources/:slug`.

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/reviews` | none | |
| POST | `/reviews` | member | `rating` 1 to 5, optional `comment`. One per user per resource (`409` on a second). Out-of-range rating: `422`. |
| GET | `/bookmark` | member | `{ bookmarked }`. |
| POST | `/bookmark` | member | `201`, or `409` if already bookmarked. |
| DELETE | `/bookmark` | member | |

## Comments

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/api/resources/:slug/comments` | none | Top-level comments with replies. |
| POST | `/api/resources/:slug/comments` | member | `body` (not blank), optional `parentId` to reply. |
| PATCH | `/api/comments/:id` | owner | `body`. |
| DELETE | `/api/comments/:id` | owner | |

## Reading progress

Mounted at `/api/progress`. All routes need a session.

| Method | Path | Notes |
|---|---|---|
| GET | `/mine` | Everything you've started. |
| GET | `/completed` | |
| GET | `/:resourceId` | |
| PUT | `/:resourceId` | Upsert. `currentPage` and `totalPages` for documents, or `currentTime` and `totalTime` (seconds) for audio. |

## Reading lists

Mounted at `/api/lists`.

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/mine` | member | |
| GET | `/user/:userId` | none | That user's public lists. |
| GET | `/:id` | none, or owner for private lists | See [Known issues](#known-issues). |
| POST | `/` | member | `title`, optional `description`, `isPublic` (default true). |
| PATCH | `/:id` | owner | |
| DELETE | `/:id` | owner | |
| POST | `/:id/items` | owner | `resourceId`, optional `note`. |
| DELETE | `/:id/items/:itemId` | owner | `itemId` is the list item's ID, not the resource's. |
| POST | `/quick-save` | member | `resourceId`. Toggles it in your default "Saved" list, creating that list the first time. |

## Clubs

Mounted at `/api/clubs`.

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/` | none | `search`, `page`, `limit`. |
| POST | `/` | member | `name` (required), `description`, `isPublic`. The creator becomes owner. |
| GET | `/:slug` | none | |
| GET | `/:slug/membership` | member | |
| POST | `/:slug/join` | member | `201`. `400` if already a member. |
| DELETE | `/:slug/leave` | member | `403` for the owner. |
| GET | `/:slug/discussions` | none | |
| POST | `/:slug/discussions` | member | `title`, `body`, optional `resourceId`. |
| GET | `/:slug/discussions/:discussionId` | none | |
| GET | `/:slug/discussions/:discussionId/comments` | none | |
| POST | `/:slug/discussions/:discussionId/comments` | member | `body`. |

Clubs are deleted by admins (`DELETE /api/admin/clubs/:id`).

## Users

Mounted at `/api/users`.

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/:id` | none | Public profile. |
| GET | `/:id/followers`, `/:id/following`, `/:id/uploads` | none | Paginated. |
| GET | `/:id/is-following` | member | `{ isFollowing }`. |
| POST | `/:id/follow` | member | `201`, `409` if already following, `400` for yourself. |
| DELETE | `/:id/follow` | member | |
| PATCH | `/me` | member | `name`, `bio`, `website`, `country`, `preferredLanguage`. |
| PATCH | `/me/notification-prefs` | member | `{ "prefs": { ... } }`. Stored as sent. |
| PATCH | `/me/password` | member | `currentPassword`, `newPassword` (8+). |
| POST | `/me/avatar` | member | Multipart, image in `avatar`. Needs object storage. |
| GET | `/me/stats` | member | Your contributor numbers: published and pending uploads, views, downloads, followers. |
| GET | `/me/bookmarks` | member | Paginated. |
| GET | `/me/bookmark-ids` | member | All bookmarked resource IDs, for marking cards. |

## Tags

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/api/tags` | none | Every tag. |
| POST | `/api/tags` | member | `name`. |

## Notifications

Mounted at `/api/notifications`. All routes need a session.

| Method | Path | Notes |
|---|---|---|
| GET | `/` | Paginated. |
| PATCH | `/read-all` | |
| PATCH | `/:id/read` | |
| DELETE | `/:id` | |

## Reports

| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/api/resources/:slug/report` | member | `reason`: `SPAM`, `COPYRIGHT`, `INAPPROPRIATE`, `MISINFORMATION`, `BROKEN_FILE` or `OTHER`; optional `details`. `400` unknown reason or your own upload, `409` already reported. |

Staff handle reports under [Admin](#admin).

## Payments

Mounted at `/api/payments`. Needs `STRIPE_SECRET_KEY` and the tier price IDs.

| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/checkout` | member | `tier`: `SUPPORTER` or `PATRON`. Returns a Stripe Checkout URL. |
| POST | `/portal` | member | Returns a Billing Portal URL. |
| POST | `/sync` | member | Pulls the subscription from Stripe, for a missed webhook. |
| POST | `/webhook` | Stripe signature | Raw body, no CSRF. Called by Stripe only. |

## Admin

Mounted at `/api/admin`. Every route needs a staff session (sign in through `/api/auth/admin/login` and `/admin/verify`). Staff actions are written to the audit log.

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/stats` | staff | Dashboard counts and recent uploads. |
| GET | `/pending` | staff | Unpublished resources, oldest first. |
| PATCH | `/resources/:id/publish` | staff | Notifies the uploader. |
| DELETE | `/resources/:id/reject` | staff | Optional `reason`. Deletes the resource and tells the uploader. |
| POST | `/resources/bulk-publish` | staff | `ids` (non-empty array). |
| POST | `/resources/bulk-reject` | staff | `ids`, optional `reason`. Empty `ids`: `400`. |
| GET | `/resources` | admin | All resources. `search`, `type`. |
| PATCH | `/resources/:id/edit` | admin | Any metadata field, including the taxonomy ones. |
| DELETE | `/resources/:id` | admin | |
| GET | `/users` | admin | `search`, `role`. |
| PATCH | `/users/:id/role` | admin | `role`: `USER`, `MODERATOR`, `ADMIN`. |
| PATCH | `/users/:id/toggle` | admin | Flips `isActive`. |
| POST | `/users/:id/message` | staff | `subject`, `message`. Email plus in-app notification. |
| GET | `/clubs` | admin | |
| DELETE | `/clubs/:id` | admin | |
| GET | `/categories` | admin | Flat list with `parentId`, `iscedCode`, `aliases`, and counts of resources and children. |
| POST | `/categories` | admin | `name`, optional `description`, `parentId`. |
| DELETE | `/categories/:id` | admin | `409` if it has sub-categories or resources. |
| GET | `/tags` | admin | |
| DELETE | `/tags/:id` | admin | |
| GET | `/staff` | admin | `{ staff, pendingInvites }`. |
| POST | `/staff/invite` | admin | `email`, `role` (`MODERATOR` or `ADMIN`). Emails a link valid for 48 hours. **If the email already has an account, it is promoted at once** and the response says `promoted: true`. The response has no invite ID; read it from `GET /staff`. |
| DELETE | `/staff/invites/:id` | admin | Cancel an invite. |
| DELETE | `/staff/:id/revoke` | admin | Demote to `USER`. |
| GET | `/reports` | staff | `status`: `OPEN` (default), `RESOLVED`, `DISMISSED`. |
| PATCH | `/reports/:id` | staff | `status`: `RESOLVED` or `DISMISSED`; anything else is `400`. |
| GET | `/audit` | admin | `action`, `actorId`, `targetType`. |
| GET | `/quarantine` | staff | Infected uploads. |
| PATCH | `/quarantine/:id/release` | admin | Mark a false positive clean. |
| DELETE | `/quarantine/:id` | admin | Delete the file and resource. |

## Metrics

Mounted at `/metrics`, outside `/api`.

| Method | Path | Auth | Notes |
|---|---|---|---|
| GET | `/prometheus` | `x-metrics-token` header equal to `METRICS_TOKEN` | Prometheus text format. Set `METRICS_TOKEN`: see [Known issues](#known-issues). |
| GET | `/dashboard` | staff | Live request rate, latency, errors, memory. |
| GET | `/history` | staff | `points` (6 to 288) recent snapshots. |
| GET | `/storage` | staff | Bucket usage. Needs object storage. |
| GET | `/meilisearch` | staff | Search engine health. |
| GET | `/email` | staff | Email provider health. |

## Testing with Postman

The **OpenShelf** collection in the "API Testing" workspace covers every route above in 13 folders, with tests on each request and saved example responses on the main ones. The collection description explains the setup; the short version:

1. Start the API with a seeded database.
2. Pick the **OpenShelf · Local** environment and check `baseUrl`.
3. Run the collection. It registers a throwaway member, creates its own data and removes most of it.

The Admin folder skips itself until a staff session exists. To include it: set `adminPassword`, run once so **Admin sign-in · step 1** emails a code, put the code in `adminOtp`, and run the Admin folder again.

Uploads, Stripe and the destructive staff actions are off by default. Turn them on with `runUploads`, `runPayments` and `runDestructive`. Requests that need an emailed code (`verifyCode`, `resetCode`, `inviteToken`) skip until you set it.

From the command line, export the collection and environment from Postman and run:

```bash
npx newman run OpenShelf.postman_collection.json -e OpenShelf-Local.postman_environment.json
```

## Known issues

These were found while building the collection and are not fixed yet.

1. **Rate limits don't apply.** In `src/middleware/rateLimiter.js`, `ipKeyGenerator` is set to `rateLimit` itself, so `keyGenerator` returns a middleware function instead of a key. express-rate-limit logs `ERR_ERL_UNKNOWN_OPTION` and the limit never trips: twelve wrong passwords in a row all return `401`, none `429`. The fix is to import `ipKeyGenerator` from `express-rate-limit` and return `ipKeyGenerator(getIp(req))`.
2. **Register can return 500 for an account it created.** Without a working `RESEND_API_KEY`, the user row is written and then the verification email throws. The client sees `500`, and trying again gets `409`.
3. **Private reading lists can't be opened with cookies.** `GET /api/lists/:id` uses `optionalAuthenticate`, which reads only the `Authorization` header. The web app authenticates with cookies, so owners get treated as anonymous on their own private lists.
4. **`PATCH /api/admin/users/:id/role` doesn't validate `role`.** An unknown value reaches Prisma and fails there.
5. **Staff invites promote existing accounts immediately**, with no acceptance step. Intentional or not, it surprises people; the Admin docs above call it out.
6. **`POST /api/admin/users/:id/message` is open to moderators**, though the comment above the route says admins only.
7. **`/metrics/prometheus` is public when `METRICS_TOKEN` is unset.** The check is `header !== process.env.METRICS_TOKEN`, and with neither set both sides are `undefined`. Set the variable in every deployment, or make the route refuse when it is empty.
