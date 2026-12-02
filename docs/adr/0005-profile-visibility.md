# ADR-0005: Application-first profile visibility

| Field | Value |
|---|---|
| Status | Accepted — pending product confirmation |
| Date | 1 December 2026 |
| Decides | Technical PRD §21, question T5; source PRD §19 Q4 and Q5 |
| Supersedes | None |

## Context

Employer candidate search and direct messaging both depend on how much of a seeker profile is discoverable. The source PRD forbids a public CV directory and requires seeker control over visibility.

## Decision (reversible default)

1. New `job_seeker_profiles.visibility` defaults to `PRIVATE`.
2. Employers may view a full profile only when the seeker has **applied to one of that organization's jobs**.
3. Employers may discover profiles outside an application only if the seeker opts into `ORGANIZATIONS` visibility.
4. `PUBLIC` visibility is not enabled in the MVP UI; contact details and CVs are never public.
5. Conversations may start only from an application, an employer invitation, or an opted-in discoverable profile.

## Consequences

- Strong privacy default; aligns with trust requirements.
- Candidate search may return few results at launch; empty states must explain opt-in.
- Product may later enable explicit public visibility behind a feature flag.

## Reversal criteria

- Product research shows employers cannot find talent without broader discovery, **and** a privacy review approves the change.
