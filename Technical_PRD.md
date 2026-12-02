# Technical Product Requirements Document (Technical PRD)
## AI-Powered Employment and Recruitment Platform

| Field | Value |
|---|---|
| Document status | Derived technical specification — for engineering review |
| Version | 1.0 |
| Date | 1 December 2026 |
| Source document | `AI_Employment_Recruitment_Platform_PRD.md` (v1.0) |
| Product type | Responsive web application |
| Working name | To be determined |
| Audience | Engineering, architecture, QA, security, product |
| Supersedes | Nothing |
| Related documents | Product PRD (source), design system specification (to be created), security/privacy assessment (to be created) |

> This document translates the product requirements into implementable technical requirements. It does **not** redefine product scope. Where a technical choice is still open, it is marked **Decision required** and linked to the source PRD's open questions. Priority labels (`P0`, `P1`, `P2`) are inherited from the source document: **P0 = MVP**, **P1 = next release**, **P2 = later enhancement**.

---

## 1. Purpose and Scope

### 1.1 Purpose

Define the system architecture, APIs, data model, workflows, non-functional behaviour, and delivery approach required to build the product described in the source PRD.

### 1.2 Relationship to the product PRD

| Source PRD section | Technical coverage in this document |
|---|---|
| 1–5 (vision, goals, users, scope, journeys) | §2, §3, §8 |
| 6 (functional requirements) | §6 (API), §7 (data), §8 (workflows), §9–§12 (matching/AI/search/files) |
| 7–8 (IA and UX) | §16 (frontend technical requirements) |
| 9 (data model) | §7 |
| 10 (non-functional requirements) | §13–§15 |
| 11 (suggested architecture) | §3–§5 |
| 12 (matching approach) | §9 |
| 13–14 (trust, monetization) | §13, §6.4 |
| 15 (analytics) | §14 |
| 16–17 (testing, roadmap) | §18–§19 |
| 18–21 (risks, questions, checklist) | §20–§22 |

A full traceability matrix is provided in §22.

### 1.3 Technical objectives

1. Enforce authorization and validation on the server for every protected action.
2. Keep matching and AI capabilities isolated behind stable interfaces so they can be replaced or improved without rewriting product workflows.
3. Make every match recommendation explainable and reproducible from stored inputs, scores, and model/version identifiers.
4. Keep private candidate data (CVs, applications, private notes, messages) access-controlled and out of logs and analytics payloads.
5. Support progressive delivery: a working P0 core, with P1/P2 features behind feature flags.
6. Meet the performance, accessibility, security, and reliability targets in §13–§16.

### 1.4 Inclusions and exclusions

**Included:** architecture, service boundaries, API contracts, database schema, background jobs, integrations, observability, security controls, testing strategy, CI/CD, and technical delivery plan.

**Excluded:** final brand assets, pricing decisions, legal text, market/category selection, detailed UI visual design, and vendor contract negotiation. These remain product/discovery decisions (source PRD §19).

---

## 2. System Context and Constraints

### 2.1 Actors

| Actor | System access |
|---|---|
| Anonymous visitor | Public website, public job listings, registration/login |
| Job seeker | Seeker workspace: profile, CV, search, applications, messages, AI assistant |
| Employer / recruiter | Employer workspace: organization, verification, jobs, applicants, candidate search, AI assistant |
| Organization owner | All employer capabilities plus team membership and permissions |
| Administrator / moderator | Verification queue, moderation, reports, user/org management, AI usage review, audit logs |
| Background workers | CV parsing, matching, notifications, cleanup, analytics rollups |
| External AI provider | Drafting, explanation, extraction, interview help; receives only explicitly permitted context |

### 2.2 External systems

| System | Direction | Purpose | Notes |
|---|---|---|---|
| Auth provider (Supabase Auth or equivalent) | Bidirectional | Identity, sessions, password reset, email verification | Must support secure httpOnly session handling at the application boundary |
| Object storage (private Supabase Storage or equivalent) | Outbound | CVs, logos, verification evidence | Private by default; signed short-lived URLs only |
| AI provider (Google Gemini) | Outbound | Assistant, drafting, extraction, semantic features | Keys server-side only; DPA and data residency review required; stub used when no key is configured |
| Transactional email (Resend or equivalent) | Outbound | Verification, application and interview notifications | No sensitive candidate content in subject lines |
| Hosting platform (Vercel or equivalent) | Inbound | Web app, server functions, edge/static assets | Confirm regional/data-residency constraints |
| Monitoring / error reporting | Outbound | Logs, traces, errors, performance | Must support PII redaction |
| Analytics store / warehouse | Outbound | Product funnels and operational dashboards | Event allowlist only; see §14.2 |

### 2.3 Architectural constraints and principles

1. **Server-side enforcement.** UI hiding is never an authorization control. Every API route and background job re-checks permissions and ownership.
2. **Separation of organization and person.** Employer organization records are independent of personal profiles; a user may hold both roles.
3. **Private by default.** CVs, phone numbers, emails, application answers, private notes, and verification evidence are never public.
4. **Explainable matching.** Scores are advisory, stored with explanations and version metadata, and never used to auto-reject or hide candidates.
5. **Human review for AI.** All AI output is labelled, stored as a suggestion, and requires explicit user confirmation before publication or submission.
6. **Async by default.** CV parsing, matching, notifications, and bulk operations run in background jobs; they never block page loads.
7. **Idempotency.** Application submission, webhook handlers, and notification delivery must be safe to retry.
8. **Replaceability.** Matching and AI sit behind interfaces (`MatchProvider`, `AIProvider`) with version identifiers.
9. **No protected characteristics in matching or ranking.** Do not collect or infer them for scoring; do not use proxies (see source PRD §6.6, §13).
10. **Localization-ready.** English and Nigerian locations/naira first, with currency, locale, and location formats abstracted from day one (source PRD §10.6).

---

## 3. Architecture

### 3.1 Logical architecture

```mermaid
flowchart TB
    subgraph Clients
        WEB[Responsive Web App\nNext.js + TypeScript]
    end

    subgraph EdgeAndApp["Edge / Application Layer"]
        BFF[Web / BFF\nServer functions + API routes]
        AUTHZ[Authorization middleware\nRBAC + resource ownership]
        VALID[Validation layer\nZod schemas]
    end

    subgraph Domain["Domain Services (modular monolith)"]
        IDENTITY[Identity & Profiles]
        ORG[Organizations & Verification]
        JOBS[Jobs & Search]
        APPS[Applications & Pipeline]
        MSG[Messaging & Notifications]
        MATCH[Matching Engine]
        AI[AI Gateway]
        ADMIN[Admin & Moderation]
    end

    subgraph Data["Data Layer"]
        PG[(PostgreSQL\ntransactional data + FTS)]
        OBJ[(Private Object Storage\nCVs, logos, evidence)]
        CACHE[(Cache / KV\nrate limits, sessions, drafts)]
        QUEUE[(Job Queue\nasync workers)]
    end

    subgraph External
        AUTHP[Auth Provider]
        AIAPI[AI Provider]
        MAIL[Email Provider]
        OBS[Monitoring & Analytics]
    end

    WEB --> BFF
    BFF --> AUTHZ --> VALID --> Domain
    Domain --> PG
    Domain --> OBJ
    Domain --> CACHE
    Domain --> QUEUE
    IDENTITY <--> AUTHP
    AI --> AIAPI
    MSG --> MAIL
    QUEUE --> Domain
    Domain --> OBS
```

### 3.2 Component responsibilities

| Component | Responsibility | Why separated |
|---|---|---|
| Web / BFF | Rendering, form handling, session cookie, API aggregation | Keeps provider keys and tokens off the client |
| Authorization middleware | Role check + ownership check + organization scope check | Single enforcement point; prevents IDOR |
| Validation layer | Schema validation, normalization, business rule checks | Consistent errors across routes and workers |
| Identity & Profiles | Users, roles, seeker profiles, CV metadata | Shared by seeker and employer experiences |
| Organizations & Verification | Org records, membership, verification submissions, badges | Trust workflow with admin review |
| Jobs & Search | Job CRUD/lifecycle, FTS, filters, saved jobs | High read volume; independently cacheable |
| Applications & Pipeline | Apply, dedupe, stage history, private notes, exports | State machine with strict access rules |
| Messaging & Notifications | Conversations, messages, in-app notifications, email dispatch | Async delivery and abuse controls |
| Matching Engine | Score computation, explanations, recommendations, feedback | Must be tunable, versioned, testable |
| AI Gateway | Prompt registry, context building, guardrails, usage limits | Central cost/safety/privacy control |
| Admin & Moderation | Queues, actions, audit trail, configuration | Privileged operations with full auditability |
| Job Queue | Retryable background work | Decouples slow work from requests |

### 3.3 Deployment topology (recommended)

```mermaid
flowchart LR
    U[User] --> CDN[CDN / Static assets]
    U --> APP[Web app + server functions\nregional deployment]
    APP --> DBP[(Postgres primary)]
    DBP --> DBR[(Postgres replica\nread-heavy queries)]
    APP --> STORE[(Private object storage)]
    APP --> Q[Managed queue]
    Q --> W[Worker fleet\nparser, matcher, notifier]
    APP --> EXT[Auth / AI / Email providers]
```

**Requirements**

- Development, staging, and production environments with isolated data and keys (source PRD §10.5).
- Production database backups with **tested restore** at least monthly (source PRD §10.2).
- No production data in development or staging unless anonymized.
- Secrets via managed secret store; rotation procedure documented.
- **Decision required:** single-region vs multi-region deployment, tied to data residency and NDPA review (source PRD §10.4, §19 Q1).

### 3.4 Key request flows

#### 3.4.1 Job seeker applies to a job

```mermaid
sequenceDiagram
    participant S as Seeker browser
    participant B as BFF/API
    participant D as Applications service
    participant DB as PostgreSQL
    participant Q as Queue
    participant N as Notification worker

    S->>B: POST /v1/jobs/{jobId}/applications (Idempotency-Key)
    B->>B: Session + role + ownership check
    B->>B: Validate payload/schema
    B->>D: submitApplication(userId, jobId, cvId, answers)
    D->>DB: BEGIN; lock job+profile rows
    D->>DB: Check job open, no duplicate active application
    D->>DB: INSERT application + answers + stage_history
    D->>DB: COMMIT
    D->>Q: enqueue application.submitted
    D-->>B: 201 application
    B-->>S: Confirmation + application id
    Q->>N: deliver in-app + email notification
```

Failure handling: duplicate key or idempotency replay returns the original application with `200`; expired/closed job returns `409 JOB_NOT_OPEN`; invalid CV ownership returns `403`.

#### 3.4.2 Employer publishes a job

```mermaid
sequenceDiagram
    participant E as Employer browser
    participant B as API
    participant J as Jobs service
    participant AI as AI Gateway
    participant DB as PostgreSQL
    participant Q as Queue

    E->>B: POST /v1/jobs (draft)
    B->>J: createDraft(orgId, actorId)
    J->>DB: INSERT job status=DRAFT
    E->>B: POST /v1/ai/job-description/draft
    B->>AI: generate(context=job draft, employer-supplied facts)
    AI-->>E: Suggestion (not published)
    E->>B: PATCH /v1/jobs/{id} (user-confirmed content)
    B->>J: validate + save
    E->>B: POST /v1/jobs/{id}/publish
    J->>DB: Set status=PENDING_REVIEW or ACTIVE per policy
    J->>Q: enqueue moderation check / indexing / matching
    J-->>E: 202 + status
```

#### 3.4.3 AI assistant request

```mermaid
sequenceDiagram
    participant U as User
    participant B as API
    participant G as AI Gateway
    participant P as Prompt registry
    participant A as AI Provider
    participant DB as PostgreSQL

    U->>B: POST /v1/ai/conversations/{id}/messages
    B->>G: authorize + rate-limit + validate
    G->>DB: Load allowed context (user-supplied data only)
    G->>P: Resolve versioned prompt + guardrail config
    G->>A: completion with bounded context and timeout
    A-->>G: draft response
    G->>G: Safety checks, provenance attach, AI label
    G->>DB: Store ai_interaction (prompt version, refs, tokens, cost)
    G-->>U: labelled suggestion + "requires review" notice
```

---

## 4. Technology Stack (Recommended)

Choices from source PRD §11. Confirm pricing, data residency, provider terms, and integration constraints before implementation.

| Layer | Technology | Technical requirement / rationale |
|---|---|---|
| Frontend | Next.js + TypeScript (App Router) | Responsive SSR/CSR app, type-safe API contracts |
| Styling | Tailwind CSS + design tokens | Implements palette in source PRD §8.1 |
| Components | shadcn/ui or equivalent | Accessible primitives; keyboard and focus support |
| Backend / API | Next.js server functions + `/v1` route handlers | Modular monolith; server-side authorization |
| Database | PostgreSQL 15+ | Relational integrity, FTS, JSONB for config |
| Auth | Supabase Auth or equivalent | Email/password, verification, reset, sessions |
| File storage | Private Supabase Storage or equivalent | Signed URLs, access policies, scan hooks |
| AI | Google Gemini via AI Gateway (`gemini-2.5-flash` default) | Drafting, explanation, extraction, semantic features |
| Search | PostgreSQL full-text search + trigram similarity | Sufficient for MVP; replaceable later |
| Background jobs | Managed queue + workers (e.g. pg-boss / BullMQ / platform queue) | Retries, backoff, idempotency |
| Email | Resend or equivalent | Transactional templates and delivery tracking |
| Hosting | Vercel or equivalent | Deployment, preview environments, edge caching |
| Monitoring | Error/performance monitoring service | Traces, logs, alerts, PII redaction |
| Validation | Zod or equivalent | Shared schemas for API and forms |
| Testing | Vitest/Jest, Playwright, axe, k6 or equivalent | See §18 |

**Explicitly avoided in P0:** separate microservice deployment, search cluster (Elasticsearch), websocket infrastructure, external vector database, and paid advertising/boosting infrastructure. Add only when measured thresholds in §15.4 are crossed.

---

## 5. Code Organization (Recommended)

```
src/
  app/                        # Routes and layouts (public, seeker, employer, admin)
  components/                 # Shared UI + design-system components
  lib/
    api/                      # Response helpers, problem+json errors, pagination
    auth/                     # Session, RBAC, ownership checks
    validation/               # Zod schemas per domain
    db/                       # Client, migrations, query helpers
    domains/
      identity/               # users, roles, profiles, CV metadata
      organizations/          # orgs, members, verification
      jobs/                   # job CRUD, lifecycle, search
      applications/           # applications, stages, notes
      messaging/              # conversations, messages, blocking
      matching/               # scoring, explanations, provider interface
      ai/                     # gateway, prompts, guardrails, usage
      admin/                  # moderation, reports, audit
      notifications/          # in-app + email dispatch
  jobs/                       # Background job handlers and schedulers
  types/                      # Shared domain types
  tests/                      # unit, integration, e2e, accessibility
migrations/                   # Versioned SQL migrations
docs/                         # ADRs, runbooks, event catalogue
```

**Rules**

- Domains expose internal interfaces; cross-domain writes go through domain service functions, not direct table access from UI routes.
- Every domain owns its validation schemas and authorization policy.
- No AI provider SDK calls outside `lib/domains/ai`.
- No raw SQL built from user input; use parameterized queries or an ORM query builder.

---

## 6. API Specification

### 6.1 Conventions

- Base path: `/v1`. JSON only (`application/json; charset=utf-8`).
- Auth: httpOnly, Secure, SameSite cookie session established by the auth provider flow; bearer tokens only for server-to-server worker calls.
- Resource IDs: UUIDv7 or UUIDv4 strings. Never expose sequential integer keys.
- Timestamps: ISO 8601 UTC (`2026-12-01T09:00:00Z`).
- Money: integer minor units plus ISO 4217 currency code, e.g. `{ "amount": 25000000, "currency": "NGN" }`. Never float.
- Collections: cursor pagination by default (`?limit=20&cursor=...`), offset allowed for admin tables.
- Filtering: repeatable query params, e.g. `?employmentType=FULL_TIME&workArrangement=REMOTE`.
- Writes that may be retried require `Idempotency-Key`; server stores the key and result for 24 hours.
- All mutations require CSRF protection for cookie-based sessions.
- Rate limits: see §6.3.

### 6.2 Error model

Use `application/problem+json` (RFC 9457 style):

```json
{
  "type": "https://api.example.com/errors/VALIDATION_FAILED",
  "title": "Validation failed",
  "status": 422,
  "detail": "Salary range minimum must not exceed maximum.",
  "instance": "/v1/jobs",
  "correlationId": "01JQ...",
  "errors": [
    { "field": "salary.min", "code": "MIN_GT_MAX", "message": "..." }
  ]
}
```

| Status | Code | Typical cause |
|---|---|---|
| 400 | `BAD_REQUEST` | Malformed JSON/query |
| 401 | `UNAUTHENTICATED` | Missing/expired session |
| 403 | `FORBIDDEN` | Role or ownership failure |
| 404 | `NOT_FOUND` | Unknown ID or deliberately hidden resource |
| 409 | `CONFLICT` / `DUPLICATE_APPLICATION` / `JOB_NOT_OPEN` | State conflict |
| 413 | `FILE_TOO_LARGE` | Upload exceeds limit |
| 422 | `VALIDATION_FAILED` | Schema/business validation |
| 429 | `RATE_LIMITED` | Quota exceeded; includes `Retry-After` |
| 500 | `INTERNAL_ERROR` | Unexpected; correlation ID logged |

Never leak stack traces, SQL, provider errors, or another user's data in error responses.

### 6.3 Rate limits (initial, configurable)

| Endpoint group | Limit | Rationale |
|---|---|---|
| Auth (login, reset) | 10 requests / IP / 15 min | Credential stuffing (source PRD §10.4) |
| Applications | 10 / user / hour | Spam applications |
| Messaging | 30 / user / hour | Abuse control |
| AI endpoints | Role-based daily quota + 20 / hour | Cost control (source PRD §6.9, §18 risks) |
| Public search | 60 / IP / min | Scraping |
| Uploads | 20 / user / hour | Storage abuse |

### 6.4 Endpoint catalogue

#### 6.4.1 Identity and accounts

| Method | Path | Purpose | Access | Priority |
|---|---|---|---|---|
| POST | `/v1/auth/register` | Create account with role selection | Anonymous | P0 |
| POST | `/v1/auth/verify-email` | Confirm email token | Anonymous | P0 |
| POST | `/v1/auth/password-reset/request` | Request reset link | Anonymous | P0 |
| POST | `/v1/auth/password-reset/confirm` | Set new password | Anonymous | P0 |
| GET | `/v1/me` | Current user, roles, org memberships | Authenticated | P0 |
| PATCH | `/v1/me` | Account settings | Authenticated | P0 |
| POST | `/v1/me/roles` | Add role (seeker/employer) | Authenticated | P0 |
| DELETE | `/v1/me` | Request account deletion | Authenticated | P0 |
| GET | `/v1/me/export` | Request data export | Authenticated | P0 |
| GET | `/v1/me/preferences` | Notification/privacy preferences | Authenticated | P1 |
| PATCH | `/v1/me/preferences` | Update preferences | Authenticated | P1 |

Auth-07 (RBAC on every protected action) is implemented in middleware, not per-route ad hoc checks.

#### 6.4.2 Job seeker profiles and CVs

| Method | Path | Purpose | Access | Priority |
|---|---|---|---|---|
| GET | `/v1/seekers/me` | Own profile | Seeker | P0 |
| PATCH | `/v1/seekers/me` | Update headline, summary, location, visibility | Seeker | P0 |
| POST | `/v1/seekers/me/experience` | Add experience | Seeker | P0 |
| PATCH | `/v1/seekers/me/experience/{id}` | Update experience | Seeker (owner) | P0 |
| DELETE | `/v1/seekers/me/experience/{id}` | Remove experience | Seeker (owner) | P0 |
| POST | `/v1/seekers/me/education` | Add education | Seeker | P0 |
| POST | `/v1/seekers/me/certifications` | Add certification | Seeker | P0 |
| POST | `/v1/seekers/me/skills` | Add skill (normalized) | Seeker | P0 |
| PATCH | `/v1/seekers/me/preferences` | Roles, locations, salary, work arrangement | Seeker | P0 |
| POST | `/v1/seekers/me/cvs` | Request upload URL / upload CV | Seeker | P0 |
| GET | `/v1/seekers/me/cvs` | List CV metadata | Seeker | P0 |
| DELETE | `/v1/seekers/me/cvs/{id}` | Remove CV | Seeker (owner) | P0 |
| GET | `/v1/seekers/{id}/public` | Limited public profile (only if opted in) | Authenticated | P0 |
| GET | `/v1/seekers/me/completeness` | Completion score + guidance | Seeker | P1 |
| POST | `/v1/seekers/me/cvs/{id}/generate` | Generate PDF CV from profile | Seeker | P1 |

#### 6.4.3 Organizations and verification

| Method | Path | Purpose | Access | Priority |
|---|---|---|---|---|
| POST | `/v1/organizations` | Create organization | Authenticated | P0 |
| GET | `/v1/organizations/{id}` | Public organization details | Authenticated | P0 |
| PATCH | `/v1/organizations/{id}` | Edit organization details | Org owner/admin member | P1 |
| POST | `/v1/organizations/{id}/logo` | Upload logo | Org owner/admin member | P0 |
| POST | `/v1/organizations/{id}/verification` | Submit verification evidence | Org owner | P0 |
| GET | `/v1/organizations/{id}/verification` | Verification status | Org members | P0 |
| GET | `/v1/organizations/{id}/members` | List members | Org owner/admin | P1 |
| POST | `/v1/organizations/{id}/invitations` | Invite recruiter | Org owner | P1 |
| PATCH | `/v1/organizations/{id}/members/{userId}` | Change permissions | Org owner | P1 |

#### 6.4.4 Jobs, search, discovery

| Method | Path | Purpose | Access | Priority |
|---|---|---|---|---|
| POST | `/v1/jobs` | Create draft | Org member with `job:write` | P0 |
| GET | `/v1/jobs/{id}` | Job detail (including match explanation if seeker) | Authenticated | P0 |
| PATCH | `/v1/jobs/{id}` | Update job | Org member with `job:write`, owner org | P0 |
| POST | `/v1/jobs/{id}/publish` | Publish / request review | Org member with `job:publish` | P0 |
| POST | `/v1/jobs/{id}/pause` | Pause job | Org member with `job:write` | P0 |
| POST | `/v1/jobs/{id}/close` | Close job | Org member with `job:write` | P0 |
| POST | `/v1/jobs/{id}/duplicate` | Duplicate prior post | Org member | P1 |
| GET | `/v1/jobs` | Search jobs (keyword, filters, cursor) | Anyone (public jobs) | P0 |
| GET | `/v1/jobs/recommended` | Recommended jobs for seeker | Seeker | P0 |
| GET | `/v1/seekers/me/saved-jobs` | Saved jobs | Seeker | P0 |
| POST | `/v1/jobs/{id}/save` | Save job | Seeker | P0 |
| DELETE | `/v1/jobs/{id}/save` | Unsave job | Seeker | P0 |
| GET | `/v1/organizations/{id}/jobs` | Organization's jobs | Org members / public | P0 |
| GET | `/v1/seekers/me/job-alerts` | Saved searches/alerts | Seeker | P1 |
| POST | `/v1/seekers/me/job-alerts` | Create job alert | Seeker | P1 |

#### 6.4.5 Applications and pipeline

| Method | Path | Purpose | Access | Priority |
|---|---|---|---|---|
| POST | `/v1/jobs/{id}/applications` | Apply (idempotent) | Seeker | P0 |
| GET | `/v1/seekers/me/applications` | Own application history | Seeker | P0 |
| GET | `/v1/applications/{id}` | Application detail | Applicant or authorized org member | P0 |
| POST | `/v1/applications/{id}/withdraw` | Withdraw application | Applicant | P0 |
| GET | `/v1/jobs/{id}/applications` | Applicant list with filters | Authorized org member | P0 |
| PATCH | `/v1/applications/{id}/status` | Transition stage | Authorized org member | P0 |
| GET | `/v1/applications/{id}/history` | Stage history | Applicant or authorized org member | P0 |
| POST | `/v1/applications/{id}/notes` | Private employer note | Authorized org member | P1 |
| GET | `/v1/applications/{id}/notes` | Private notes | Authorized org member, never applicant | P1 |
| POST | `/v1/jobs/{id}/questions` | Employer-defined job-related questions | Authorized org member | P0 |

#### 6.4.6 Matching

| Method | Path | Purpose | Access | Priority |
|---|---|---|---|---|
| GET | `/v1/matches/jobs` | Ranked jobs for seeker + explanations | Seeker | P0 |
| GET | `/v1/matches/candidates` | Ranked candidates for a job | Org member with `candidate:read` | P0 |
| GET | `/v1/matches/{id}/explanation` | Detailed explanation | Involved seeker or org member | P0 |
| POST | `/v1/matches/{id}/feedback` | Report irrelevant/inaccurate match | Seeker or org member | P1 |
| GET | `/v1/admin/matches/quality` | Quality/bias monitoring | Admin | P1 |

#### 6.4.7 Messaging and notifications

| Method | Path | Purpose | Access | Priority |
|---|---|---|---|---|
| POST | `/v1/conversations` | Start conversation (policy-gated) | Authenticated | P0 |
| GET | `/v1/conversations` | List conversations | Participant | P0 |
| GET | `/v1/conversations/{id}/messages` | Messages (cursor) | Participant | P0 |
| POST | `/v1/conversations/{id}/messages` | Send message | Participant | P0 |
| POST | `/v1/users/{id}/block` | Block account | Authenticated | P0 |
| POST | `/v1/reports` | Report job/user/message | Authenticated | P0 |
| GET | `/v1/notifications` | In-app notifications | Recipient | P0 |
| POST | `/v1/notifications/{id}/read` | Mark read | Recipient | P0 |
| PATCH | `/v1/me/notification-preferences` | Channel preferences | Authenticated | P1 |
| POST | `/v1/interviews` | Schedule interview | Org member + applicant | P1 |

#### 6.4.8 AI assistant

| Method | Path | Purpose | Access | Priority |
|---|---|---|---|---|
| POST | `/v1/ai/conversations` | Create AI chat | Seeker / Employer | P0 |
| POST | `/v1/ai/conversations/{id}/messages` | Send prompt, get labelled suggestion | Owner | P0 |
| POST | `/v1/ai/job-description/draft` | Draft/improve job description | Org member | P0 |
| POST | `/v1/ai/profile/suggest` | Improve profile summary/wording | Seeker | P0 |
| POST | `/v1/ai/match/explain` | Explain match factors from stored data | Authenticated | P0 |
| POST | `/v1/ai/interview/prepare` | Interview questions/practice | Seeker / Employer | P1 |
| POST | `/v1/ai/cv/layout` | Generate CV layout/PDF source | Seeker | P1 |
| POST | `/v1/ai/{interactionId}/report` | Report harmful/inaccurate output | Authenticated | P0 |
| GET | `/v1/admin/ai/usage` | Usage/cost/safety dashboard | Admin | P0 |

#### 6.4.9 Administration

| Method | Path | Purpose | Access | Priority |
|---|---|---|---|---|
| GET | `/v1/admin/verifications` | Verification queue | Admin | P0 |
| POST | `/v1/admin/verifications/{id}/decision` | Approve / reject / request action | Admin | P0 |
| GET | `/v1/admin/moderation/jobs` | Job moderation queue | Admin | P0 |
| POST | `/v1/admin/moderation/jobs/{id}` | Hide / restore / remove | Admin | P0 |
| GET | `/v1/admin/reports` | User reports queue | Admin | P0 |
| POST | `/v1/admin/reports/{id}/resolve` | Resolve report + action | Admin | P0 |
| POST | `/v1/admin/users/{id}/suspend` | Suspend user | Admin | P0 |
| POST | `/v1/admin/organizations/{id}/suspend` | Suspend organization | Admin | P0 |
| GET | `/v1/admin/audit-logs` | Query audit trail | Admin | P0 |
| GET | `/v1/admin/metrics` | Operational dashboard data | Admin | P1 |
| POST | `/v1/admin/appeals/{id}/review` | Review moderation appeal | Admin | P1 |

---

## 7. Data Model

### 7.1 Conventions

- Primary key: `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`.
- Every table: `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`, `updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`.
- Soft deletion only where recovery is meaningful (`deleted_at TIMESTAMPTZ NULL`); hard deletion handled by the retention job.
- Money stored as `BIGINT` minor units + `currency CHAR(3)`.
- Flexible configuration (matching weights, feature flags) in `JSONB` with schema validation in application code.
- Foreign keys with explicit `ON DELETE` behaviour; no orphaned application or audit records.
- Row-level security or equivalent server-enforced tenancy for organization-scoped tables.
- Indexes chosen from actual query patterns in §6 and §12; reviewed after load testing.

### 7.2 Enums

| Enum | Values |
|---|---|
| `account_role` | `SEEKER`, `EMPLOYER`, `ADMIN` |
| `org_member_role` | `OWNER`, `ADMIN`, `RECRUITER`, `VIEWER` |
| `verification_status` | `NOT_SUBMITTED`, `PENDING`, `VERIFIED`, `ACTION_REQUIRED`, `REJECTED` |
| `job_status` | `DRAFT`, `PENDING_REVIEW`, `ACTIVE`, `PAUSED`, `CLOSED`, `REMOVED` |
| `employment_type` | `FULL_TIME`, `PART_TIME`, `CONTRACT`, `INTERNSHIP`, `TEMPORARY`, `FREELANCE` |
| `work_arrangement` | `ON_SITE`, `HYBRID`, `REMOTE` |
| `application_status` | `SUBMITTED`, `UNDER_REVIEW`, `SHORTLISTED`, `INTERVIEW`, `OFFER`, `HIRED`, `REJECTED`, `WITHDRAWN` |
| `requirement_type` | `REQUIRED`, `PREFERRED` |
| `visibility` | `PRIVATE`, `ORGANIZATIONS`, `PUBLIC` (opt-in only) |
| `report_status` | `OPEN`, `IN_REVIEW`, `RESOLVED`, `DISMISSED` |
| `notification_type` | `APPLICATION_STATUS`, `NEW_APPLICATION`, `MESSAGE`, `INTERVIEW`, `MATCH`, `VERIFICATION`, `MODERATION`, `SYSTEM` |
| `ai_interaction_type` | `CHAT`, `JOB_DRAFT`, `PROFILE_SUGGEST`, `MATCH_EXPLAIN`, `INTERVIEW_PREP`, `CV_LAYOUT`, `EXTRACTION` |

### 7.3 Tables

#### Identity and profiles

| Table | Key columns | Constraints / notes |
|---|---|---|
| `users` | `id`, `email` CITEXT UNIQUE, `auth_subject` UNIQUE, `account_state` (`ACTIVE`,`SUSPENDED`,`DELETION_REQUESTED`), `email_verified_at`, `last_login_at` | Password hashes owned by auth provider, not this table |
| `user_roles` | `user_id`, `role`, `organization_id NULL` | Unique (`user_id`,`role`,`organization_id`); employer role scoped to org |
| `job_seeker_profiles` | `user_id` UNIQUE, `headline`, `summary`, `location_id`, `visibility`, `completeness_snapshot JSONB` | Visibility default `PRIVATE`; seeker controls sharing |
| `experiences` | `id`, `profile_id`, `organization_name`, `title`, `start_date`, `end_date NULL`, `description`, `is_current` | Validate date ordering |
| `educations` | `id`, `profile_id`, `institution`, `qualification`, `field_of_study`, `start_date`, `end_date NULL` | — |
| `certifications` | `id`, `profile_id`, `name`, `issuer`, `issued_at`, `expires_at NULL` | Supports SEEK-02 |
| `portfolio_links` | `id`, `profile_id`, `url`, `label` | Validate URL scheme; no script URLs |
| `skills` | `id`, `canonical_name` CITEXT UNIQUE, `category`, `aliases TEXT[]` | Normalization job merges duplicates |
| `profile_skills` | `profile_id`, `skill_id`, `proficiency`, `years_experience NULL` | PK (`profile_id`,`skill_id`) |
| `cv_documents` | `id`, `profile_id`, `storage_key`, `file_name`, `mime_type`, `size_bytes`, `scan_status`, `visibility`, `is_primary` | Private bucket; no public URL column |
| `seeker_preferences` | `profile_id`, `desired_roles TEXT[]`, `industries TEXT[]`, `locations TEXT[]`, `salary_min`, `salary_max`, `currency`, `work_arrangements[]`, `employment_types[]`, `open_to_relocation` | Used by matching |

#### Organizations and verification

| Table | Key columns | Constraints / notes |
|---|---|---|
| `organizations` | `id`, `name`, `industry`, `description`, `website`, `location_id`, `logo_storage_key NULL`, `verification_status`, `account_state` | Verified badge derived from `verification_status = VERIFIED` only |
| `organization_members` | `organization_id`, `user_id`, `role`, `invited_at`, `accepted_at NULL` | PK (`organization_id`,`user_id`); max one OWNER enforced |
| `organization_invitations` | `id`, `organization_id`, `email`, `role`, `token_hash`, `expires_at`, `accepted_at NULL` | Single-use token |
| `verifications` | `id`, `organization_id`, `submitted_by`, `evidence JSONB` (storage keys only), `status`, `reviewer_id NULL`, `review_notes NULL`, `submitted_at`, `reviewed_at NULL` | Evidence files private; never logged |
| `locations` | `id`, `country_code`, `state`, `city`, `normalized_name` | Nigeria-first; extensible |

#### Jobs and discovery

| Table | Key columns | Constraints / notes |
|---|---|---|
| `jobs` | `id`, `organization_id`, `title`, `description`, `responsibilities`, `location_id NULL`, `work_arrangement`, `employment_type`, `salary_min NULL`, `salary_max NULL`, `salary_disclosed`, `currency`, `experience_min_years NULL`, `education_requirement NULL`, `status`, `published_at NULL`, `closing_at NULL`, `moderation_state`, `search_vector TSVECTOR`, `duplicate_of NULL` | CHECK salary_min <= salary_max; partial index on ACTIVE |
| `job_skills` | `job_id`, `skill_id`, `requirement_type`, `min_years NULL` | PK (`job_id`,`skill_id`,`requirement_type`) |
| `job_questions` | `id`, `job_id`, `prompt`, `type`, `required`, `max_length`, `position` | Job-related questions only; no sensitive data prompts |
| `saved_jobs` | `user_id`, `job_id`, `created_at` | PK (`user_id`,`job_id`) |
| `job_alerts` | `id`, `user_id`, `filters JSONB`, `frequency`, `last_sent_at` | P1 |

#### Applications and pipeline

| Table | Key columns | Constraints / notes |
|---|---|---|
| `applications` | `id`, `job_id`, `applicant_profile_id`, `cv_document_id`, `status`, `source` (`ORGANIC`,`RECOMMENDATION`), `submitted_at`, `closed_at NULL`, `idempotency_key` | Unique (`job_id`,`applicant_profile_id`) while active; see APP-02 |
| `application_answers` | `application_id`, `question_id`, `answer TEXT` | PK (`application_id`,`question_id`); encrypted at rest if sensitive |
| `application_stage_history` | `id`, `application_id`, `from_status NULL`, `to_status`, `actor_id`, `actor_type`, `note NULL`, `created_at` | Immutable append-only |
| `private_notes` | `id`, `application_id`, `author_id`, `body` | Never returned to applicant; audit read access |
| `shortlists` | `id`, `organization_id`, `name`, `created_by` | P1 |

#### Matching

| Table | Key columns | Constraints / notes |
|---|---|---|
| `matches` | `id`, `job_id`, `profile_id`, `direction` (`JOB_TO_SEEKER`,`SEEKER_TO_JOB`), `score NUMERIC(5,2)`, `band` (`STRONG`,`GOOD`,`PARTIAL`,`WEAK`), `explanation JSONB`, `input_snapshot JSONB`, `model_version`, `config_version`, `created_at`, `expires_at` | Snapshot enables reproducibility; score is alignment, not hire probability |
| `match_feedback` | `id`, `match_id`, `user_id`, `reason`, `comment NULL` | P1; feeds quality review |
| `match_configs` | `version`, `weights JSONB`, `thresholds JSONB`, `hard_constraints JSONB`, `published_by`, `published_at` | Immutable versions; no in-place edits |

#### Communication and trust

| Table | Key columns | Constraints / notes |
|---|---|---|
| `conversations` | `id`, `context_type NULL`, `context_id NULL`, `created_at`, `closed_at NULL` | Context may be application or job |
| `conversation_participants` | `conversation_id`, `user_id`, `last_read_at NULL`, `joined_at` | PK (conversation, user); max participant set enforced |
| `messages` | `id`, `conversation_id`, `sender_id`, `body`, `attachments JSONB`, `created_at`, `edited_at NULL` | Body scanned; size limited |
| `blocked_users` | `blocker_id`, `blocked_id`, `created_at` | PK pair |
| `notifications` | `id`, `user_id`, `type`, `title`, `body`, `data JSONB`, `read_at NULL`, `created_at` | No CV/private-note content in body |
| `notification_preferences` | `user_id`, `type`, `in_app`, `email`, `whatsapp` | `whatsapp` default false, explicit opt-in |
| `reports` | `id`, `reporter_id`, `target_type`, `target_id`, `reason`, `details`, `status`, `resolution NULL`, `resolver_id NULL`, `resolved_at NULL` | One open report per (reporter, target) |
| `audit_logs` | `id`, `actor_id`, `actor_type`, `action`, `target_type`, `target_id`, `metadata JSONB`, `ip_hash`, `created_at` | Append-only; no sensitive payload values |
| `appeals` | `id`, `report_id NULL`, `moderation_action_id NULL`, `submitted_by`, `reason`, `status`, `reviewer_id NULL` | P1 |
| `ai_interactions` | `id`, `user_id`, `type`, `prompt_version`, `context_refs JSONB`, `output_ref`, `input_tokens`, `output_tokens`, `cost_estimate`, `safety_flags JSONB`, `user_confirmed_at NULL`, `created_at` | Provenance and usage monitoring |
| `ai_usage_counters` | `user_id`, `period_start`, `requests`, `tokens`, `cost_estimate` | Enforces quotas |
| `analytics_events` | `id`, `event_name`, `actor_id NULL`, `anonymous_id NULL`, `properties JSONB`, `created_at` | Allowlisted properties only; can be streamed to warehouse instead |

### 7.4 Indexing strategy (initial)

| Index | Table / columns | Supports |
|---|---|---|
| B-tree unique | `users(email)`, `users(auth_subject)`, `skills(canonical_name)` | Login, skill normalization |
| B-tree | `jobs(organization_id, status, published_at DESC)` | Employer job list |
| Partial B-tree | `jobs(status, published_at DESC) WHERE status = 'ACTIVE'` | Public search default |
| GIN | `jobs(search_vector)` | Full-text keyword search |
| GIN | `jobs(title gin_trgm_ops)`, `skills(canonical_name gin_trgm_ops)` | Fuzzy title/skill matching |
| B-tree | `job_skills(skill_id, requirement_type)` | Candidate search by skill |
| B-tree | `applications(job_id, status, submitted_at DESC)` | Applicant pipeline |
| Unique partial | `applications(job_id, applicant_profile_id) WHERE status NOT IN ('WITHDRAWN','REJECTED')` | APP-02 dedupe |
| B-tree | `matches(profile_id, direction, score DESC)` | Recommendations |
| B-tree | `matches(job_id, direction, score DESC)` | Candidate recommendations |
| B-tree | `notifications(user_id, read_at, created_at DESC)` | Inbox |
| B-tree | `audit_logs(created_at DESC, actor_id)` | Admin review |
| GIN | `analytics_events(properties jsonb_path_ops)` | Funnel queries |

All indexes to be validated with `EXPLAIN ANALYZE` against seeded representative data before release.

### 7.5 Authorization model

**Roles and permissions**

| Permission | SEEKER | EMPLOYER (RECRUITER) | EMPLOYER (ADMIN/OWNER) | ADMIN |
|---|---|---|---|---|
| Edit own profile / CV | Yes | — | — | No (read only with cause) |
| Create organization | — | No | Yes | No |
| Post/publish job | — | `job:write` (publish requires `job:publish`) | Yes | No |
| View own org applicants | — | Yes | Yes | No |
| View another org's applicants | No | No | No | No |
| View candidate not applied to job | No | Only opted-in profiles / job-related search | Yes | No |
| Change application status | — | Yes | Yes | No |
| Read private notes | — | Yes (org-scoped) | Yes | No |
| Moderate users/jobs | No | No | No | Yes |
| View audit logs | No | No | No | Yes |
| Use AI features | Yes (quota) | Yes (quota) | Yes (quota) | Usage dashboard only |

**Enforcement layers**

1. Route middleware: authenticated? correct role?
2. Service layer: organization membership and permission code check.
3. Query layer: always scope by `organization_id` or `user_id`; row-level security as defence in depth.
4. Object storage: signed URLs minted only after ownership check; short TTL (5–15 minutes).

### 7.6 Retention and deletion

| Data | Rule (initial proposal; legal review required) |
|---|---|
| Draft jobs | Retain 90 days, then delete |
| Closed jobs | Retain 24 months for application history, then archive/anonymize |
| Applications | Retain 24 months after closure; earlier on valid erasure request |
| CVs | Retain while active + 12 months after last use; delete on request |
| Messages | Retain 24 months; delete on report resolution where appropriate |
| Verification evidence | Retain 12 months after decision unless dispute pending |
| AI interactions | Retain 12 months (safety/audit); exclude private content from output storage where possible |
| Audit logs | Retain 24 months minimum |
| Analytics events | Aggregate after 14 months; raw events deleted |

Account deletion workflow: verify identity → anonymize PII → cancel scheduled jobs → revoke sessions → remove private files → record audit event → retain only legally required records. Export must be machine-readable JSON plus user files.

---

## 8. Technical Workflows

### 8.1 Registration and onboarding

1. `POST /v1/auth/register` creates auth identity and `users` row in `EMAIL_UNVERIFIED` state; no workspace access until verification.
2. Email verification token is single-use, hashed at rest, expires in 24 hours.
3. On verification, role selection creates `user_roles`; seeker creates `job_seeker_profiles`; employer creates or joins `organizations`.
4. Onboarding state machine: `STARTED → PROFILE → PREFERENCES → COMPLETE`. Progress is server-derived from persisted fields, not client-only state.
5. All onboarding steps save via PATCH endpoints so partial progress survives reload (source PRD §8.3).

### 8.2 Employer verification

1. Owner submits verification with evidence file keys (company registration, website/domain proof, authorized representative evidence as applicable).
2. Status `NOT_SUBMITTED → PENDING`; enqueue admin review job.
3. Admin opens queue, sees submitted evidence via signed URLs, records decision.
4. `PENDING → VERIFIED | ACTION_REQUIRED | REJECTED`; every transition writes `audit_logs` and a notification.
5. Badge rendering depends solely on `organizations.verification_status = VERIFIED`; unverified employers are still labelled honestly (source PRD §13).
6. Re-verification trigger: ownership change, critical org detail change, or report outcome.

**Decision required:** evidence requirements by organization type (source PRD §19 Q3).

### 8.3 Job lifecycle

State machine:

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> PENDING_REVIEW: publish (if moderation required)
    DRAFT --> ACTIVE: publish (auto-approve policy)
    PENDING_REVIEW --> ACTIVE: admin approve
    PENDING_REVIEW --> DRAFT: admin request changes
    ACTIVE --> PAUSED: employer pause
    PAUSED --> ACTIVE: employer resume
    ACTIVE --> CLOSED: employer close / deadline passed
    PAUSED --> CLOSED: employer close
    ACTIVE --> REMOVED: admin moderation
    PAUSED --> REMOVED: admin moderation
    REMOVED --> [*]
```

Rules:

- Publishing requires all P0 fields from JOB-02, verified organization where policy requires it, and valid dates.
- Content moderation checks: prohibited content, discriminatory language, sensitive-data requests, duplicate listings, salary conflicts.
- On `ACTIVE`, enqueue initial matching batch; on `CLOSED`, stop recommendations and block new applications atomically.
- Every status transition writes `audit_logs` with actor and reason.

### 8.4 Application submission and deduplication

1. Validate job is `ACTIVE`, not expired, and seeker profile meets minimum required fields.
2. Verify `cv_document_id` belongs to the applicant and passed scanning.
3. Transaction: acquire advisory lock on `(job_id, profile_id)`, check for an active application, insert application + answers + initial stage history.
4. Unique partial index enforces dedupe even under concurrent requests (APP-02).
5. Idempotency key replay returns the existing application.
6. Enqueue notifications and refresh matches asynchronously.
7. Employer-defined questions are validated against `job_questions`; no free-text field may request protected or sensitive information.

### 8.5 Application status transitions

Allowed transitions (configurable per policy):

```
SUBMITTED → UNDER_REVIEW | REJECTED | WITHDRAWN
UNDER_REVIEW → SHORTLISTED | INTERVIEW | REJECTED | WITHDRAWN
SHORTLISTED → INTERVIEW | OFFER | REJECTED
INTERVIEW → OFFER | REJECTED
OFFER → HIRED | REJECTED
HIRED → (terminal)
REJECTED → (terminal unless resubmission explicitly allowed)
WITHDRAWN → (terminal)
```

Implementation rules:

- Transition service checks permission, org ownership, and allowed edge before writing.
- Append-only `application_stage_history`; update `applications.status` in the same transaction.
- `application_status_changed` event and candidate notification enqueued after commit.
- Rejection reasons must use respectful, non-discriminatory templated labels; no automated AI rejection (source PRD §6.9, §13).

### 8.6 Messaging

1. Conversations are created only under an allowed context: an existing application, an employer invitation, or an opted-in candidate profile (source PRD §19 Q5).
2. Participants checked on every read/write; blocked users cannot message each other.
3. Message body validated, length-limited, scanned for malicious URLs and obvious scam patterns.
4. In-app notification created synchronously; email digest sent via worker if preferences allow.
5. Users can report a message or participant; reports enter admin queue.
6. Polling/cursor fetch for MVP; websockets are P1/P2 only if latency requirements justify them.

### 8.7 Notifications

| Trigger | In-app | Email | Priority |
|---|---|---|---|
| Email verification, password reset | — | Yes | P0 |
| Application submitted | Yes (seeker) | Yes | P0 |
| Application status changed | Yes (seeker) | Yes | P0 |
| New applicant | Yes (employer digest) | Configurable | P0 |
| Message received | Yes | Digest | P0 |
| Interview update | Yes | Yes | P0 |
| Verification decision | Yes | Yes | P0 |
| Match available | Yes | Digest | P0 |
| Moderation action | Yes | Yes | P0 |

Delivery requirements: template registry, per-user channel preferences, retry with exponential backoff, dead-letter queue, bounce/complaint handling, and no private content in email subjects or previews.

### 8.8 CV upload and extraction

1. Client requests signed upload URL; server validates MIME type, size (initial: PDF/DOC/DOCX, 10 MB), and creates `cv_documents` row with `scan_status = PENDING`.
2. Upload lands in private bucket; post-upload hook runs malware scan and file-type verification.
3. On `CLEAN`, enqueue parsing job. Parser runs server-side in a sandbox with timeout and size limits.
4. Extracted fields are stored as **suggestions** in a staging table; user must review and confirm before they enter `experiences`, `educations`, or `skills` (source PRD §5.1, §6.9).
5. Never expose raw extractions to employers without confirmation.
6. Failed parsing gives a clear retry/manual-entry path; failed uploads are recoverable (source PRD §10.2).

### 8.9 Admin moderation and audit

1. Reports and verification submissions enter separate queues with SLA timers (fraud review target: within 2 business days, source PRD §2.2).
2. Admin actions require a reason code; privileged routes are role-gated and logged.
3. `audit_logs` record actor, action, target, timestamp, IP hash, and metadata; logs are append-only and queryable only by admins.
4. Affected users receive a notification and, for enforcement actions, an appeal path (P1).
5. Sensitive evidence is accessed via short-lived signed links with access logged.

---

## 9. Matching Engine — Technical Design

### 9.1 Position in the system

Matching is a domain service with a provider interface, invoked by background jobs, not during page rendering. Both job seeker recommendations and candidate recommendations use the same scorer with reversed subject.

```
Input snapshot → normalization → hard-constraint check → weighted scoring → banding
→ explanation generation → persistence (matches + model/config version) → API read
```

### 9.2 MVP scoring model

Initial weights from source PRD §12.1; stored in `match_configs` and tunable without code deployment.

| Dimension | Default weight | Data source |
|---|---:|---|
| Required skills | 35% | `job_skills` (REQUIRED) ∩ `profile_skills` |
| Relevant experience | 25% | `experiences` + `profile_skills.years_experience` vs `jobs.experience_min_years` |
| Role and industry alignment | 15% | `seeker_preferences.desired_roles/industries` vs job title/industry |
| Location / work arrangement | 10% | Location, `work_arrangement`, relocation preference |
| Preferred skills | 10% | `job_skills` (PREFERRED) ∩ `profile_skills` |
| Salary compatibility | 5% | Overlap of seeker range and disclosed job range; ignored when either side undisclosed |

Normalization: redistributed over available dimensions when a dimension has no data, with a `dataCompleteness` flag included in the explanation.

### 9.3 Scoring pseudocode

```ts
function scoreMatch(job, profile, config): MatchResult {
  const snapshot = buildInputSnapshot(job, profile);       // immutable, stored
  const constraints = evaluateHardConstraints(job, profile, config); // required only

  const dimensionScores = config.weights.map(({ dimension, weight }) => {
    const raw = computeDimension(dimension, snapshot);      // 0..1
    return { dimension, weight, raw, contribution: raw * weight };
  });

  const activeWeight = sum(availableDimensions.map(d => d.weight));
  const score = round(100 * sum(contributions) / activeWeight, 1);

  const band = bandFor(score, config.thresholds);          // STRONG/GOOD/PARTIAL/WEAK
  const explanation = {
    summary: buildSummary(score, band),
    matched: dimensionScores.filter(d => d.raw >= 0.8),
    partial: dimensionScores.filter(d => d.raw >= 0.4 && d.raw < 0.8),
    missing: dimensionScores.filter(d => d.raw < 0.4),
    hardConstraints: constraints,
    dataCompleteness: computeCompleteness(snapshot),
    disclaimer: 'Alignment with listed criteria, not a prediction of hiring success.'
  };

  return { score, band, explanation, snapshot, configVersion: config.version };
}
```

### 9.4 Rules and safeguards

- Mandatory requirements are evaluated explicitly and explained; they **do not silently hide** candidates or jobs (source PRD §6.6, §12.1).
- No protected characteristics or proxies are inputs; location is used only for genuine work-location compatibility, not demographic inference.
- Users can correct inaccurate profile data and see the effect after recomputation (MATCH-04).
- Employers can review all applicants regardless of rank; there is no score-based auto-reject.
- Match rows include `model_version`, `config_version`, and `input_snapshot` for auditability.
- Recommendations are cached with TTL (initial: 6 hours) and recomputed on material profile/job changes or explicit refresh.
- `match_feedback` feeds review queues; no automatic retraining in P0.

### 9.5 Later improvements (P1/P2)

- Skill/title normalization service with canonical aliases.
- Embeddings for semantic similarity of skills and job terminology; stored versioned alongside rules-based scores.
- Feedback-weighted ranking after reviewed samples show improvement.
- Disparate-impact testing across lawful, appropriate groups (MATCH-05); results reviewed before release.
- A/B evaluation harness with relevance labels from human reviewers.

---

## 10. AI Gateway — Technical Design

### 10.1 Responsibilities

Single server-side boundary for all AI calls: authorization, quota checks, context building, prompt selection, provider calls, guardrails, provenance, storage, and reporting.

### 10.2 Prompt and context architecture

| Capability | Allowed context | Output | Priority |
|---|---|---|---|
| Job description drafting | Employer-supplied job draft, organization public info, approved skill taxonomy | Suggested text, missing-field list | P0 |
| Profile wording | Seeker's own confirmed profile fields | Suggested summary/bullets | P0 |
| Match explanation | Stored `matches.explanation` + job/profile facts | Plain-language explanation | P0 |
| Chat/FAQ | Product docs, user's own role/context | Guidance, no claims of fact about third parties | P0 |
| Interview preparation | Job description supplied by platform, user's own profile | Questions/practice prompts | P1 |
| CV layout | Confirmed profile content | Layout/data for PDF generation | P1 |
| CV extraction | Uploaded document text | Staged suggestions requiring confirmation | P1 |

Rules:

- Prompts are versioned in a registry (`prompt_key`, `version`, `template`, `guardrails`, `owner`).
- Context is retrieved server-side by explicit allowlist; the client cannot inject arbitrary records or other users' data.
- System prompts state: identify as AI, never invent facts, never infer protected characteristics, never make hiring decisions, flag insufficient information.
- Candidate summaries must cite `source_refs` to candidate-supplied fields (AI-01..AI-07 safety requirements).

### 10.3 Guardrails and safety pipeline

```
Request → auth + role + quota → context allowlist → prompt render
→ provider call (timeout ~15s, bounded tokens) → output validation
→ PII/protected-attribute scan → fact/provenance check → AI label + review notice
→ persist ai_interaction → labelled response
```

- Output that fails checks is withheld and replaced with a safe fallback message; incident flag recorded.
- All AI-generated job posts, CV text, and messages remain `SUGGESTED` until the user explicitly confirms; no direct publish path from AI output.
- AI features are labelled in the UI and subject to "This is a suggestion; review before use" copy.
- Report mechanism on every AI interaction (`POST /v1/ai/{id}/report`).
- Rate limits and daily quotas per user/role; cost metrics per interaction; admin dashboard for anomalies.

### 10.4 Privacy and provider controls

- No private candidate data sent to the AI provider unless necessary, disclosed, protected, and covered by appropriate agreements (source PRD §6.9).
- Redact emails, phone numbers, national IDs, and addresses before sending where they are not required for the task.
- No verification documents sent to AI providers in P0.
- Provider keys never in browser code; secrets rotated on a schedule.
- Data residency and retention terms must be confirmed before launch (source PRD §11).

### 10.5 Failure modes

| Failure | Behaviour |
|---|---|
| Provider timeout | Retry once with backoff, then safe fallback + "AI unavailable" message |
| Quota exceeded | 429 with reset time; core product workflows remain usable |
| Unsafe output | Withhold, log safety flag, show generic guidance |
| Provider outage | AI features degraded; search, apply, and messaging unaffected |

---

## 11. Search and Discovery

### 11.1 Job search

- `search_vector` generated from title, description, responsibilities, skills, and organization name with weighting (title highest).
- Filters: keyword, location, salary min, experience, work arrangement, employment type, industry, date posted, verification status.
- Only `ACTIVE` jobs appear in public results; `PAUSED`, `CLOSED`, and `REMOVED` excluded unless employer views own jobs.
- Results return: id, title, organization, verification badge, location/arrangement, salary display, posted/closing dates, and match band for signed-in seekers.
- Cursor pagination; stable sort by relevance then `published_at DESC`.
- Synonym handling via normalized skill taxonomy and trigram similarity in MVP; semantic search is P1/P2.

### 11.2 Candidate search

- Available to employers with `candidate:read`; results limited to opted-in profiles and applicants to the employer's own jobs.
- Filters: skills, years of experience, role, location, work arrangement, salary expectation.
- Return only fields permitted by the seeker's visibility setting; no contact details unless an application/conversation exists.
- Every candidate search query is audit-logged with actor and filters (not result bodies) to detect abuse.

### 11.3 Recommendations

- `GET /v1/jobs/recommended` and `GET /v1/matches/candidates` read precomputed `matches` rows; no synchronous scoring.
- Cache headers and per-user cache keys; invalidate on profile/job material change.
- Empty states explain how to improve profile completeness (source PRD §8.3).

---

## 12. File Storage

| Property | Requirement |
|---|---|
| Bucket | Private; no public read policy |
| Access | Signed URLs, 5–15 minute TTL, minted after ownership/permission check |
| Types | PDF, DOC, DOCX for CVs; PNG/JPG/WebP for logos/verification images (initial) |
| Size | 10 MB CVs, 5 MB images (initial, configurable) |
| Validation | MIME + magic-byte check, virus/malware scan, rename to storage key |
| Metadata | Stored in DB; never derive access control from file name |
| Deletion | Soft mark then scheduled hard delete; cascade with account/deletion requests |
| Logging | Log access event (actor, file id, purpose); never log signed URL |
| CDN | Public assets (logos of verified orgs) may be cached; CVs never cached publicly |

---

## 13. Security and Privacy

### 13.1 Threat model summary

| Threat | Control |
|---|---|
| Credential stuffing | Rate limits, MFA-ready auth flow, breached-password checks where available |
| IDOR / cross-tenant access | Middleware + service-layer ownership checks + RLS; automated tests in §18 |
| SQL injection / XSS / CSRF | Parameterized queries, output encoding, CSRF tokens, strict CSP |
| Malicious uploads | Private storage, type verification, malware scan, sandboxed parsing |
| AI prompt injection | Context allowlist, system/user message separation, no tool execution from content |
| Data exfiltration via analytics | Event allowlist, property schema validation, PII scanning in CI |
| Privileged abuse | Role-gated admin routes, reason codes, append-only audit log, review of admin actions |
| Scam/fraudulent jobs | Verification, reporting, moderation, user warnings |
| Bias in matching | Job-related inputs, explainability, versioned config, periodic review |
| Account takeover | Secure session cookies, session revocation on password reset/deletion |

### 13.2 Security controls

- HTTPS everywhere; HSTS; secure cookie attributes.
- Password handling delegated to auth provider secure mechanisms.
- Least-privilege service accounts; separate keys per environment.
- Input validation on every boundary; output encoding in templates.
- Security headers: CSP, X-Content-Type-Options, Referrer-Policy, frame restrictions.
- Rate limiting at edge and application layers.
- Dependency scanning, secret scanning, and SAST in CI.
- Security review before enabling any new AI context source.
- Annual (and pre-launch) penetration test recommended.

### 13.3 Privacy controls

- Privacy notice and consent capture at registration and before optional channels (WhatsApp).
- Data minimization: do not request sensitive personal data unless genuinely required (source PRD §13).
- Seeker visibility controls; private CVs and contact details by default.
- Data access, correction, export, and deletion workflows (AUTH-05).
- Legal assessment of NDPA and other applicable regimes before launch (source PRD §10.4).
- No analytics or AI context from protected characteristics.
- Do not publish fabricated testimonials, logos, counts, or statistics (source PRD §8.4).

### 13.4 Audit requirements

Auditable events: verification decision, job moderation action, user/org suspension, role/permission change, private note access by admin, data export, account deletion, AI safety flag, match config publish. Metadata excludes message bodies, CV content, and document contents.

---

## 14. Observability, Analytics, and Operations

### 14.1 Operational telemetry

| Signal | Implementation | Alert example |
|---|---|---|
| Logs | Structured JSON with `correlationId`, `userId` hashed, no PII | Error rate > 2% for 10 min |
| Traces | Request spans across API, DB, queue, AI provider | p95 latency breach |
| Metrics | RED metrics per endpoint; queue depth; worker lag | Queue lag > 15 min |
| Errors | Error reporting with grouping and release tags | New regression after deploy |
| Uptime | Synthetic checks on public pages and key APIs | Availability below SLO |

Service availability target: **99.5%** excluding planned maintenance (source PRD §10.2), i.e. roughly 3.6 hours/month error budget. Track error budget burns and freeze risky releases when depleted.

### 14.2 Product analytics

Implement the event catalogue from source PRD §15:

`signup_started`, `signup_completed`, `email_verified`, `profile_completed`, `cv_uploaded`, `employer_verification_submitted`, `employer_verified`, `job_draft_created`, `job_published`, `job_viewed`, `job_saved`, `application_submitted`, `application_status_changed`, `candidate_shortlisted`, `message_sent`, `match_viewed`, `match_feedback_submitted`, `ai_assistant_used`, `job_reported`.

Event envelope:

```json
{
  "event": "application_submitted",
  "occurredAt": "2026-12-01T09:00:00Z",
  "correlationId": "01JQ...",
  "actor": { "userId": "hash-or-id", "role": "SEEKER" },
  "context": { "jobId": "...", "applicationId": "..." },
  "properties": { "source": "RECOMMENDATION" },
  "schemaVersion": 1
}
```

Rules: allowlisted event names and properties, schema validation at ingest, no CV text/message bodies/salary-sensitive free text, pseudonymous IDs where possible, retention per §7.6.

### 14.3 Dashboards

- Product funnel: registration → profile → search → apply → employer response.
- Time to first relevant match.
- Employer response rate (applications with a status update).
- Match engagement (open/save) and feedback rate.
- AI usage, cost, quota breaches, safety flags.
- Moderation SLA and report resolution time.
- System health: latency, errors, queue lag, backup status.

Metrics must be segmentable by user type, job category, location, and channel (source PRD §2.2), without exposing sensitive data.

### 14.4 Runbooks

Required before launch: incident response, suspected data breach, AI provider outage, email provider outage, queue backlog, database restore, moderation escalation, account deletion request, and fraud spike.

---

## 15. Performance, Reliability, and Scalability

### 15.1 Performance budgets (proposed targets)

| Surface | Target |
|---|---|
| LCP | ≤ 2.5s at p75 mobile |
| INP | ≤ 200ms at p75 |
| CLS | ≤ 0.1 |
| Public page / search API | p95 ≤ 300ms |
| Authenticated read API | p95 ≤ 400ms |
| Write API (non-AI) | p95 ≤ 800ms |
| Initial match batch | Completes within 5 minutes of publish/profile completion |
| CV parsing | Completes within 2 minutes for 10 MB file |
| Email delivery | Within 1 minute for critical events |

Targets are proposals pending baseline measurement; tune after load testing.

### 15.2 Techniques

- Pagination and cursor-based loading for jobs, applicants, messages, notifications, and admin tables.
- Avoid N+1 queries; use explicit selects and batching.
- Cache public job detail and search facets with short TTL; never cache private applicant data in shared caches.
- Defer AI and matching to workers; show optimistic "processing" states.
- Optimize images via platform transformations; lazy-load below-the-fold content.
- Connection pooling and statement timeouts; read replicas for search/reporting when justified.
- Idempotent workers with retry/backoff and dead-letter handling.

### 15.3 Reliability

- Database backups daily with point-in-time recovery where available; restore test monthly.
- Health checks and graceful degradation for AI, email, and storage.
- Failed uploads/submissions recoverable via retry, not lost drafts.
- Duplicate applications prevented by DB constraints, not only application logic.
- Deployments are incremental with rollback capability; migrations are backward-compatible (expand → migrate → contract).

### 15.4 Scale triggers

| Trigger | Action |
|---|---|
| Search p95 > 300ms after index tuning | Introduce dedicated search index/service |
| Match batches regularly exceed SLA | Add worker capacity / incremental recomputation |
| AI cost exceeds budget | Reduce context, change model tier, tighten quotas |
| Message concurrency exceeds polling capacity | Evaluate websocket transport |
| Admin queues exceed SLA | Add staffing/triage automation, not model changes |

---

## 16. Frontend Technical Requirements

### 16.1 Structure

- Separate route groups: `(public)`, `(seeker)`, `(employer)`, `(admin)` with layout-level auth guards.
- Server components for read-heavy pages; client components only for interactive forms/chat/filters.
- Shared design-token file generated from the palette in source PRD §8.1; no hard-coded colours in components.
- Form state via React Hook Form (or equivalent) + shared Zod schemas reused by API validation.
- Draft autosave for long forms (job posting, profile) with explicit "Saved" indicator.

### 16.2 Accessibility

- Target WCAG 2.2 AA (source PRD §10.3).
- Semantic HTML, labelled inputs, visible focus, keyboard-operable filters/modals/dialogs.
- Contrast checks for caramel/gold on cream; gold used sparingly and not as the sole status indicator.
- Status conveyed with text + icon, not colour alone.
- Screen-reader announcements for form errors, status changes, and notifications.
- Browser zoom to 200% without loss of functionality.

### 16.3 State and data fetching

- Server-derived authorization state; never trust client role claims for access decisions.
- TanStack Query (or equivalent) for server cache with stale-while-revalidate for lists.
- Optimistic UI only where rollback is defined (save job, mark notification read); never optimistic application submission.
- All mutation errors rendered from `problem+json` field errors.

### 16.4 AI UI requirements

- Persistent but unobtrusive assistant entry point (source PRD §8.2).
- AI content visually labelled with "Suggestion — review before use" and explicit Confirm/Discard actions.
- Contextual actions on job detail, profile summary, job draft, and applicant summary screens.
- Clear quota/usage feedback and graceful unavailable state.

---

## 17. Environments, CI/CD, and Release Management

### 17.1 Environments

| Environment | Data | Purpose |
|---|---|---|
| Local | Seeded synthetic data | Development |
| Preview (per PR) | Synthetic data | Design/QA review |
| Staging | Anonymized or synthetic | Integration, accessibility, security testing |
| Production | Real data | Live |

### 17.2 CI pipeline

1. Install with locked dependencies.
2. Type check, lint, format check.
3. Unit tests with coverage thresholds on domain logic (matching, status machine, authorization).
4. Schema validation: migration lint, forward/backward compatibility check.
5. Integration tests against ephemeral Postgres + storage emulator.
6. Build and artifact scan (secrets, dependencies).
7. Deploy preview; run Playwright smoke + axe checks.
8. Manual approval for production; staged rollout with monitoring.

### 17.3 Database changes

- All schema changes via versioned migrations; no ad hoc production SQL.
- Expand/contract pattern for breaking changes.
- Migration rollback script for every release.
- Seed scripts for representative job categories/locations for testing.

### 17.4 Feature flags

P1/P2 capabilities ship behind flags: `ai_interview_prep`, `cv_generation`, `job_alerts`, `whatsapp_notifications`, `recruiter_teams`, `semantic_matching`, `company_reviews`. Flags evaluated server-side; no unreleased feature exposed by default.

---

## 18. Testing Strategy and Acceptance Criteria

### 18.1 Test layers

| Layer | Scope | Tooling (suggested) |
|---|---|---|
| Unit | Scoring formulas, validators, state machines, formatters | Vitest/Jest |
| Integration | API routes + DB + auth mocks + storage emulator | Playwright API / Supertest |
| Contract | API schema and event schema validation | Zod/OpenAPI checks |
| E2E | Full user journeys in browser | Playwright |
| Accessibility | Keyboard navigation, axe rules, contrast | axe + manual screen-reader pass |
| Security | Authorization/IDOR matrix, CSRF, upload abuse, injection | Automated suite + manual test |
| Performance | Key page/API load and match batch SLA | k6 or equivalent |
| AI evaluation | Prompt regression set, hallucination/provenance checks | Custom harness |

### 18.2 Critical end-to-end acceptance tests

Mapped directly from source PRD §16.1:

| # | Test | Technical assertion |
|---|---|---|
| 1 | Seeker registers, verifies email, completes profile | Session issued only after verification; profile persists; `profile_completed` event emitted |
| 2 | Seeker searches, filters, opens, applies | Only ACTIVE jobs returned; application row with stage history created |
| 3 | Seeker sees application and status | Status from DB; candidate cannot see private notes |
| 4 | Employer registers, creates org, submits verification | Org role scoped; evidence private; admin queue entry created |
| 5 | Employer publishes complete job | Validation passes; status transition audited; matching job enqueued |
| 6 | Employer views applicants and updates status | Org-scoped query; allowed transition; history appended |
| 7 | Candidate notified on status change | In-app + email delivered per preferences; no duplicate on retry |
| 8 | User cannot access another user's CV/application | 403/404 from API and direct signed-URL attempt |
| 9 | Employer cannot access another org's applicants | Org scope enforced at service + query layer |
| 10 | AI output labelled and review-gated | `ai_interactions` row exists; no direct publish from AI output |
| 11 | Admin resolves report with audit entry | Audit log contains actor/action/target/reason |
| 12 | Core workflows on mobile and keyboard-only | Responsive layout; axe clean; keyboard path completes |

### 18.3 Definition of done (technical supplement)

A feature is complete when:

- Acceptance criteria pass in staging.
- Authorization and validation are server-side and covered by tests.
- Loading, empty, success, and error states implemented.
- Migration reviewed; rollback tested where applicable.
- Analytics events documented and validated against schema.
- Observability: logs/traces/metrics and alerts in place.
- Security and privacy review completed; no PII in logs/analytics.
- Accessibility checks pass.
- Feature flag and rollback plan defined.
- Runbook updated for operational features.

---

## 19. Technical Delivery Plan

Aligned with source PRD §17.

### Phase 1 — MVP foundation (P0)

| Workstream | Deliverables | Exit criteria |
|---|---|---|
| Platform | Repo structure, CI/CD, environments, secrets, monitoring | Preview + staging deploy with rollback tested |
| Identity | Auth, RBAC middleware, profile and org schemas | Auth matrix tests pass |
| Profiles | Seeker profile, CV upload/private storage, org profile + verification submission | Seeker/employer onboarding end-to-end |
| Jobs | Job CRUD, lifecycle, FTS + filters, job detail | Employer publishes; seeker finds job |
| Applications | Apply with dedupe, pipeline, stage history, notifications | Source PRD §16.1 tests 1–9 pass |
| Matching | Rules-based scorer, explanations, recommendations, config versions | Explainable matches; no auto-reject |
| AI (basic) | AI Gateway, chat, job/profile drafting, match explanation, usage controls | Tests 10 and AI safety checks pass |
| Trust | Admin verification/moderation, reports, audit logs | Test 11 passes; fraud SLA measurable |
| Quality | Responsive, accessibility, E2E suite, backup/restore | Test 12 passes; restore tested |

### Phase 2 — AI and communication

AI interview prep, CV generation/parsing with confirmation, match feedback, improved messaging, notification preferences, interview scheduling, admin AI dashboard, bias evaluation harness.

### Phase 3 — Growth

Recruiter teams, analytics, semantic matching, job alerts, WhatsApp integration (opt-in), company reviews, learning recommendations. Each feature flag-gated with measured rollout.

### Phase 0 prerequisites (not engineering-owned)

Confirm launch market, job categories, verification evidence rules, profile visibility policy, messaging policy, salary display policy, AI budget, support staffing, and brand (source PRD §19). Engineering should block on these only where they change schema or policy defaults.

---

## 20. Technical Risks and Mitigations

| Risk | Technical impact | Mitigation |
|---|---|---|
| Authorization gaps across many endpoints | Cross-tenant data exposure | Central middleware + ownership service + IDOR test matrix in CI |
| Matching perceived as unfair | Trust and adoption loss | Versioned config, explainability, human review, no auto-reject, bias checks |
| AI hallucination or prompt injection | Misleading content, privacy leak | Context allowlist, provenance, guardrails, user confirmation, reporting |
| AI cost overrun | Unsustainable ops | Quotas, token caps, model tiering, caching, cost dashboards |
| Slow matching/search at scale | Poor UX | Async jobs, indexes, pagination, scale triggers in §15.4 |
| Upload abuse / malware | Security incident | Type checks, scanning, private storage, rate limits |
| Provider outages (auth/email/AI) | Workflow failure | Degraded modes, retries, fallbacks, SLAs and monitoring |
| Migration mistakes | Data loss/downtime | Expand/contract, rollback scripts, staging rehearsal |
| Overly complex first release | Delayed launch | Strict P0 boundary; P1/P2 behind flags |
| Missing operational ownership | SLAs unmet | Named on-call, runbooks, escalation path before launch |

---

## 21. Open Technical Questions

| # | Question | Blocks | Owner suggestion |
|---|---|---|---|
| T1 | Single-region vs multi-region, and acceptable data residency | Architecture, provider choice | Engineering + legal |
| T2 | Auth provider session model (cookie BFF vs direct SDK) | API and frontend auth | Engineering |
| T3 | RLS vs application-layer tenancy (or both) | Data layer | Engineering + security |
| T4 | Employer verification evidence schema by organization type | Verification schema | Product + legal |
| T5 | Profile visibility default: opted-in discoverability or application-only | Candidate search API | Product |
| T6 | Messaging start policy: immediate vs post-application/invitation | Conversation rules | Product + trust |
| T7 | Salary display default and mandatory/optional policy | Validation rules | Product |
| T8 | AI monthly budget, quotas, and approved model tiers | AI Gateway config | Product + finance |
| T9 | File size/type limits and scanning vendor | Storage pipeline | Engineering + security |
| T10 | Search scale threshold at which dedicated search service is justified | Infrastructure budget | Engineering |
| T11 | Retention periods per jurisdiction | Deletion jobs | Legal + engineering |
| T12 | Whether WhatsApp integration is technically and legally viable | P2 scope | Product + legal |

These complement the product questions in source PRD §19 and should be resolved during discovery/Phase 1 design reviews.

---

## 22. Traceability Matrix

| Source PRD requirement | Technical implementation | Priority |
|---|---|---|
| AUTH-01–07 | §6.4.1, §7.3, §7.5, §8.1, §13 | P0 |
| SEEK-01–05 | §6.4.2, §7.3, §8.8, §12 | P0 |
| SEEK-06–08 | §6.4.2, §9, §10.2 | P1 |
| EMP-01–03, EMP-05 | §6.4.3, §7.3, §8.2 | P0 |
| EMP-04, EMP-06 | §6.4.3, §7.5 | P1 |
| JOB-01–05 | §6.4.4, §7.3, §8.3, §11.1 | P0 |
| JOB-06–07 | §6.4.4, §14.3 | P1 |
| DISC-01–06 | §6.4.4, §11, §9 | P0 |
| DISC-07 | §6.4.4, §7.3 | P1 |
| MATCH-01–03 | §9, §6.4.6 | P0 |
| MATCH-04–06 | §9.4, §9.5, §6.4.6, §14.3 | P1 |
| APP-01–06 | §6.4.5, §8.4, §8.5, §8.7 | P0 |
| APP-07–08 | §6.4.5, §7.3 | P1/P2 |
| MSG-01–04 | §6.4.7, §8.6, §8.7 | P0 |
| MSG-05–06 | §6.4.7, §7.3 | P1 |
| MSG-07 | §7.3, §21 T12 | P2 |
| AI-01–04, AI-07 | §10, §6.4.8, §14.3 | P0 |
| AI-05–06 | §10.2, §6.4.8 | P1 |
| ADMIN-01–04 | §6.4.9, §8.9, §13.4 | P0 |
| ADMIN-05–06 | §6.4.9, §14.3, §7.3 | P1 |
| Product PRD §10.1–10.6 | §15, §16.2, §13, §17, §2.3 | P0 |
| Product PRD §12 | §9 | P0 |
| Product PRD §13 | §13, §9.4, §10.3 | P0 |
| Product PRD §15 | §14.2 | P0 |
| Product PRD §16 | §18 | P0 |
| Product PRD §17 | §19 | P0 |

---

**End of Technical PRD v1.0.** Next step: review open questions in §21, then produce architecture decision records (ADRs) for T1–T5 and a migration-backed schema skeleton before feature implementation begins.
