# ADR-0001: Single-region deployment with provider-agnostic configuration

| Field | Value |
|---|---|
| Status | Accepted — reversible |
| Date | 1 December 2026 |
| Decides | Technical PRD §21, question T1 |
| Supersedes | None |

## Context

The source PRD requires development, staging, and production environments, private data handling, and a legal review of applicable data protection obligations (including Nigeria's NDPA). Multi-region deployment would add data-replication, consistency, and residency complexity before product-market fit is proven.

## Decision

1. Launch with a **single application region** and a single primary PostgreSQL database plus backups.
2. The exact region is a **deployment-time configuration**, not a code assumption. All provider endpoints, storage region, and AI/email regions are set via environment variables.
3. Use read replicas only when measured search/reporting load justifies them.
4. Multi-region, active-active, or data-residency-specific routing is **out of scope for MVP** and requires a new ADR.

## Consequences

- Lower operational complexity and cost during MVP.
- Users far from the chosen region may see higher latency; monitor p95 and revisit if budgets in Technical PRD §15.1 are breached.
- Legal/privacy review must confirm the chosen region before production data is loaded.

## Reversal criteria

- Sustained p95 latency above target for a material user segment, or
- A regulatory requirement mandating in-country data residency, or
- Availability target (99.5%) cannot be met with a single region.
