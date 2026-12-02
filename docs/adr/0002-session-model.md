# ADR-0002: Cookie-based BFF session model

| Field | Value |
|---|---|
| Status | Accepted — reversible |
| Date | 1 December 2026 |
| Decides | Technical PRD §21, question T2 |
| Supersedes | None |

## Context

The AI Gateway, object storage, and matching data must never be callable directly from browser code with long-lived credentials. The application also needs a single place to enforce role and organization scope on every protected action.

## Decision

1. Use the auth provider (Supabase Auth or equivalent) for identity, verification, and password reset.
2. The Next.js server layer establishes an **httpOnly, Secure, SameSite cookie** session and acts as a backend-for-frontend.
3. Browser code receives no provider access tokens, service-role keys, or AI keys.
4. Every server route and server function resolves the session through `lib/auth/session.ts` and checks permissions through `lib/auth/rbac.ts`.
5. The scaffold ships a deterministic **development session stub** so UI work can proceed before the provider is wired. It is gated to non-production use.

## Consequences

- One authoritative authorization path; easier CSRF protection and audit logging.
- Slightly more server round-trips than a pure SPA token flow.
- Production integration must replace the stub without changing UI code.

## Reversal criteria

- A documented requirement for a public API consumed by third parties, in which case add a separate bearer-token surface rather than moving tokens into the browser.
