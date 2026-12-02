# ADR-0004: Reversible default evidence schema for employer verification

| Field | Value |
|---|---|
| Status | Accepted — pending legal review |
| Date | 1 December 2026 |
| Decides | Technical PRD §21, question T4; source PRD §19 Q3 |
| Supersedes | None |

## Context

Verification gates the verified badge and, where policy requires, job publishing. Evidence requirements differ for registered companies, sole traders, and recruiters acting on behalf of an organization. This is both a technical schema decision and a policy decision.

## Decision (reversible default)

| Organization type | Minimum evidence |
|---|---|
| Registered company / business | Business registration document **and** website or domain proof |
| Sole trader / informal business | Government-issued ID of the owner **and** website/domain proof or a client/authorization letter |
| Authorized recruiter / agent | Government-issued ID **and** written authorization from the organization |

Additional rules:

- Evidence is stored as **private object-storage keys** in `verifications.evidence JSONB`; no file contents are stored in the database or logs.
- Admin access to evidence uses short-lived signed URLs and is audit-logged.
- `verification_status = VERIFIED` is the **only** source of the badge.
- These defaults are configuration, not hard-coded UI text, so policy can change without a migration.

## Consequences

- Admin review queue can be built immediately.
- Legal review may add or relax requirements; the JSONB evidence shape accommodates change.
- Overly strict requirements could reduce employer supply; monitor verification funnel metrics.

## Reversal criteria

- Legal/product review changes acceptable evidence, or data shows the default blocks legitimate employers.
