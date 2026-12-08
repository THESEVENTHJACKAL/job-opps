# Talent Opportunity Platform — Scaffold

A runnable Next.js scaffold derived from `AI_Employment_Recruitment_Platform_PRD.md` and `Technical_PRD.md`.

> **Status:** Phase 1 write flows are implemented. Job posting, publishing, applying, status transitions, private notes, deduplication, idempotency, and permission checks run through domain services backed by an in-memory repository. Supabase email/password auth now runs through server actions with cookie-backed sessions, and signup confirmation emails are delivered by Resend when `EMAIL_PROVIDER_API_KEY` is set; the database and storage providers remain stubbed so the project still runs locally.

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open <http://localhost:3000>.

No environment variables are required for the demo UI and stubbed APIs. To use real signup/login, set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or `NEXT_PUBLIC_SUPABASE_ANON_KEY`) in `.env.local`; add `SUPABASE_SERVICE_ROLE_KEY` so signup can write the trusted role into `app_metadata`. Real confirmation emails are sent through Resend when `EMAIL_PROVIDER_API_KEY` (or `RESEND_API_KEY`) is set; `EMAIL_FROM` must be a verified sender, and `onboarding@resend.dev` only delivers to the Resend account owner until you verify a domain. Without a Resend key, signup falls back to Supabase's built-in mailer, which is rate-limited; `AUTH_DEV_AUTO_CONFIRM=true` creates accounts already confirmed for local development only (ignored in production builds). `DATABASE_URL` is only needed for `npm run db:migrate` and database-backed work. The migration runner loads `.env.local` automatically.

For live AI, set `GEMINI_API_KEY` in `.env.local`. The gateway then uses `GEMINI_MODEL` (default `gemini-2.5-flash`) through the server-side `GeminiAIProvider`; with no key it falls back to the deterministic stub. The key is never sent to the browser.

If a migration fails midway and Supabase reports an object already exists, run `docs/schema/000_reset.sql` first on that throwaway/dev database, then reapply `docs/schema/001_initial.sql`. That reset script is destructive and should never be used in production.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Local development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | TypeScript check |
| `npm test` | Unit tests (matching, state machines, write flows) |
| `npm run db:migrate` | Apply `docs/schema/*.sql` to `DATABASE_URL` |

## What is included

### Documentation and decisions

- `docs/adr/` — ADRs resolving Technical PRD questions T1–T5.
- `docs/decisions/README.md` — all technical and product assumptions applied by the scaffold.
- `docs/schema/001_initial.sql` — initial PostgreSQL schema with enums, constraints, indexes, generated FTS column, application dedupe constraint, and commented RLS templates.
- `scripts/migrate.mjs` — idempotent migration runner.

### Application

- Public landing page and informational pages.
- Seeker workspace: dashboard + notifications, profile, jobs + match explanations + apply panel, applications with withdrawal, messages.
- Employer workspace: dashboard, organization + verification, job form + publish/pause/close controls, applicants with status transitions + private notes, candidate search, messages.
- Admin workspace: overview, verification queue, reports/moderation, users placeholder, audit log preview.
- Shared design system using the PRD palette, responsive layouts, keyboard focus states, and status labels that do not rely on colour alone.

### Domain logic

- `lib/domains/matching/scorer.ts` — versioned rules-based alignment scoring with explainability and no auto-reject.
- `lib/domains/jobs/service.ts` — validated create/update/publish/pause/close with organization scoping.
- `lib/domains/jobs/status.ts` — job lifecycle state machine.
- `lib/domains/applications/service.ts` — validated submit/list/transition/withdraw/notes with dedupe and applicant-scoped idempotency.
- `lib/domains/applications/status.ts` — application pipeline state machine.
- `lib/repositories/memory.ts` — single-process repository used by the scaffold; swap for Postgres adapters.
- `lib/auth/guards.ts` + `lib/auth/rbac.ts` — role and organization permission matrices.
- `lib/validation/` — Zod schemas for job drafts, profiles, and applications.
- `lib/events/catalogue.ts` — product PRD §15 analytics allowlist.
- `lib/domains/ai/gateway.ts` — labelled, review-gated AI gateway with a Google Gemini adapter, allowlisted context refs, usage metadata, and a deterministic stub fallback.

### API surface (representative)

| Endpoint | Behaviour |
|---|---|
| `GET /api/health` | Liveness + version |
| `GET /api/v1/me` | Dev session (stub flag included) |
| `GET /api/v1/jobs?q=&workArrangement=&employmentType=&cursor=` | Public active-job search with cursor pagination |
| `POST /api/v1/jobs` | Employer creates a validated draft |
| `GET/PATCH /api/v1/jobs/:id` | Public read for active jobs; employer-only edit |
| `POST /api/v1/jobs/:id/publish|pause|close` | Employer lifecycle actions |
| `GET /api/v1/employer/jobs` | Employer's own vacancies |
| `GET /api/v1/matches/jobs` | Ranked, explained recommendations from active jobs |
| `GET /api/v1/cvs` | Seeker's scanned CVs for the apply form |
| `GET /api/v1/applications?workspace=seeker|employer` | Role-scoped application list |
| `POST /api/v1/applications` | Seeker applies; `Idempotency-Key` header supported |
| `GET /api/v1/applications/:id` | Applicant or employer-scoped detail |
| `POST /api/v1/applications/:id/status` | Employer transition (not `WITHDRAWN`) |
| `POST /api/v1/applications/:id/withdraw` | Seeker withdrawal |
| `GET/POST /api/v1/applications/:id/notes` | Private employer notes |
| `GET /api/v1/notifications` | In-app notifications |
| `POST /api/v1/ai/conversations/:id/messages` | Labelled, review-gated suggestion via Gemini, or the stub when no key is set |

Errors use an `application/problem+json` shape from `lib/api/problem.ts`; Zod validation failures become `422` with field errors.

## What is deliberately stubbed

| Area | Stub | Production integration |
|---|---|---|
| Auth | Supabase email/password sessions in `lib/auth`; dev stub for local demos | Add password reset, email templates, MFA, and OAuth providers |
| Database | In-memory repositories seeded from `lib/mock/data.ts` | Implement Postgres repository adapters using `lib/db/client.ts`; service/contract layer stays the same |
| File storage | Upload buttons disabled | Private object storage + signed URLs + scanning |
| AI | Deterministic `StubAIProvider` when `GEMINI_API_KEY` is blank | `GeminiAIProvider` is already implemented; add real quota accounting and `ai_interactions` persistence |
| Email / WhatsApp | No delivery | Notification worker + provider adapter + preferences |
| Queue / workers | No async jobs | Managed queue for matching, parsing, notifications |
| Admin actions | Disabled buttons | Server actions with reason codes and audit writes |
| Messaging | Empty states | Conversation service, blocking, reporting |

The dev session stub is disabled in production by default. It is available in development, or in a production build only when `ALLOW_DEV_SESSION_STUB=true` is set for a local smoke test. Never enable that flag in a deployed environment.

## Repository layout

```
app/                 Next.js routes (public, seeker, employer, admin, api)
components/          UI primitives, layouts, domain components
lib/
  api/               problem+json, request parsing, pagination
  auth/              Supabase session resolution, server actions, RBAC
  config.ts          env-backed configuration
  db/                PostgreSQL pool
  design/            palette tokens
  domains/           jobs, applications, matching, notifications, AI
  events/            analytics event allowlist
  repositories/      in-memory repository contracts and implementation
  mock/              seeded demo data
  validation/        Zod schemas
docs/                ADRs, decisions, schema
scripts/             migration runner
tests/               Vitest unit tests
```

## Next integration steps

1. **Auth hardening:** add password reset, email template branding, MFA, OAuth providers, and authorization tests for the Supabase session mapper.
2. **Database adapters:** run the migration, then implement the repository interfaces in `lib/repositories/types.ts` with parameterized, org/user-scoped Postgres queries.
3. **Storage:** implement signed upload URLs, malware scanning, and confirmed CV extraction before profile fields are written.
4. **Queue workers:** add jobs for matching, notification delivery, and cleanup with retries and dead-letter handling.
5. **Gemini hardening:** persist `ai_interactions` provenance, enforce per-user quota counting instead of the role gate, and add budget alerts in Google Cloud.
6. **Authorization tests:** add the IDOR/cross-tenant matrix from Technical PRD §18.2 to CI.
7. **Observability and analytics:** wire event ingest validation, structured logs with correlation IDs, traces, and the admin dashboards.
8. **Legal/security review:** confirm retention, NDPA/data residency, verification evidence rules, and AI provider terms before production data.

## Product assumptions to confirm

See `docs/decisions/README.md`. The working name, Nigeria-first defaults, salary policy, verification evidence, and visibility rules are reversible scaffolding assumptions, not final product decisions.
