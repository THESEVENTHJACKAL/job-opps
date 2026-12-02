# ADR-0003: Application-layer authorization is authoritative; RLS is defence-in-depth

| Field | Value |
|---|---|
| Status | Accepted — reversible |
| Date | 1 December 2026 |
| Decides | Technical PRD §21, question T3 |
| Supersedes | None |

## Context

Cross-tenant access to applications, CVs, and private notes is the highest-impact security risk in the product. Row-level security (RLS) depends on the auth provider exposing a trusted database identity (`auth.uid()` or equivalent), which is not yet wired in the scaffold.

## Decision

1. **Application-layer enforcement is mandatory and authoritative**: route middleware → service permission check → query scoping by `user_id` / `organization_id`.
2. Every protected query goes through a domain service; raw table access from UI routes is prohibited.
3. The initial migration includes **commented RLS policy templates** for the most sensitive tables. They are enabled only once the production auth identity is available in the database session.
4. IDOR and cross-tenant access tests are part of the required CI suite (Technical PRD §18.2).

## Consequences

- Security does not depend on a provider-specific database function during early development.
- Defence-in-depth is deferred until the auth integration lands.
- Reviewers must check both layers once RLS is enabled.

## Reversal criteria

- If the selected auth provider exposes a trusted DB role/claim, enable RLS and keep application checks (do not remove them).
